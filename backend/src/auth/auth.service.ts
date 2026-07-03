import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon from 'argon2';
import { Request } from 'express';
import { MobileSigninDto, SigninDto, VerifyOtpDto } from './dto/signin.dto';
import { AuthTokenService } from './auth-token.service';
import { PrismaService } from 'src/common/core/prisma/prisma.service';
import { errorResponse, successResponse } from 'src/common/utils/response';
import { handleAppError } from 'src/common/utils/handle-app-errors.utils';

import {
  buildLoginMessage,
  parseDevice,
} from 'src/common/utils/login-activity.util';
import {
  AccountStatusEnum,
  LoginStatusEnum,
} from 'prisma/generated/prisma/enums';
import { SmsService } from 'src/common/core/sms/sms.service';
import { CustomerSignupDto } from './dto/signup.dto';
import { generateOtp, mobileCleanup } from 'src/common/utils/otp-utilities';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private authTokenService: AuthTokenService,
    private smsService: SmsService,
  ) {}

  // ================================
  // SIGNIN
  // ================================
  async signin(signinDto: SigninDto, request: Request) {
    try {
      const user = await this.prisma.user.findFirst({
        where: {
          email: {
            equals: signinDto.email,
            mode: 'insensitive',
          },
          status: 'active',
        },
        include: {
          role: {
            select: { id: true, name: true },
          },
        },
      });

      if (!user) {
        throw new UnauthorizedException('Credentials incorrect');
      }

      const match = await argon.verify(user.passwordHash, signinDto.password);

      delete user.passwordHash;

      if (user.status === AccountStatusEnum.inactive) {
        this.logger.warn(`User account → email=${user.email} is inactive`);

        await this.recordFailedLogin(user.id, 'Inactive user login', request);

        throw new UnauthorizedException('Inactive account');
      }

      if (!match) {
        await this.recordFailedLogin(user.id, 'Wrong password', request);
        throw new UnauthorizedException('Credentials incorrect');
      }

      // Detect new device
      const isNewDevice = await this.isNewDevice(user.id, request);

      if (isNewDevice) {
        // Notify user of new device login
        // await this.notificationService.sendNewDeviceLoginAlert(user, request);
      }

      this.logger.log(
        'details',
        JSON.stringify({
          message: buildLoginMessage(
            `User login successful${isNewDevice ? ' (new device detected)' : ''}`,
            request.get('user-agent'),
            request.ip,
          ),
        }),
      );

      // Log successful login
      await this.prisma.loginActivity.create({
        data: {
          userId: user.id,
          ipAddress: request.ip,
          userAgent: request.get('user-agent'),
          status: LoginStatusEnum.success,
        },
      });

      const accessToken = await this.authTokenService.signJwtToken(
        user.id,
        user.roleId,
        'web',
      );

      const userResp = await this.prisma.user.findFirst({
        where: {
          email: {
            equals: signinDto.email,
            mode: 'insensitive',
          },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          region: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          district: {
            select: {
              id: true,
              name: true,
            },
          },
          role: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return successResponse({
        message: 'Signin successful',
        data: {
          user: {
            ...userResp,
            role: {
              id: user.role.id,
              name: user.role.name,
            },
          },
          ...accessToken,
        },
      });
    } catch (error) {
      this.logger.error(`Failed login attempt: ${JSON.stringify(error)}`);
      handleAppError(error, 'Failed to authenticate user');
    }
  }

  async generateOtpLoginSession(userId: string, mobile: string) {
    const otp = generateOtp();

    // deleting the previous OTP session if exists
    await this.prisma.otpLogin.deleteMany({
      where: { userId },
    });

    const otpSession = await this.prisma.otpLogin.create({
      data: {
        userId,
        otpHash: await argon.hash(otp),
        otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // Send OTP via SMS
    await this.smsService.sendOtp(mobile, otp);

    return otpSession.id;
  }

  async mobileSignin(dto: MobileSigninDto, request: Request) {
    try {
      dto.mobile = mobileCleanup(dto.mobile);

      this.logger.log(`Mobile signin attempt → phone=${dto.mobile}`);

      const user = await this.prisma.user.findFirst({
        where: {
          phone: {
            equals: dto.mobile,
            mode: 'insensitive',
          },
        },
      });

      if (!user) {
        return errorResponse({
          message:
            'The provided mobile number is not registered. Please sign up first.',
          error: 'account_not_found',
        });
      }

      if (user.status === AccountStatusEnum.inactive) {
        return errorResponse({
          message: 'Account is being deactivated by Dusko',
          error: 'account_deactivated',
        });
      }

      const otpSessionId = await this.generateOtpLoginSession(
        user.id,
        dto.mobile,
      );

      this.logger.log(
        `OTP for mobile signin sent → phone=${dto.mobile}, sessionId=${otpSessionId}`,
      );

      return successResponse({
        message: 'OTP sent to mobile',
        data: { sessionToken: otpSessionId },
      });
    } catch (error) {
      this.logger.error(
        `Verify mobile signin failed → ${(error as Error).message}`,
        (error as Error).stack,
      );

      handleAppError(error, 'Failed to verify mobile signin');
    }
  }

  async verifyOtp(dto: VerifyOtpDto, request: Request) {
    try {
      const session = await this.prisma.otpLogin.findUnique({
        where: { id: dto.sessionToken },
        include: {
          user: {
            include: {
              role: true,
            },
          },
        },
      });

      // expiration check
      if (session && session.otpExpiresAt < new Date()) {
        await this.prisma.otpLogin.delete({ where: { id: dto.sessionToken } });

        throw new UnauthorizedException('OTP has expired');
      }

      if (!session) {
        throw new UnauthorizedException('Invalid OTP session');
      }

      const isValidOtp = await argon.verify(session.otpHash, dto.otp);

      if (!isValidOtp) {
        await this.recordFailedLogin(
          session.userId,
          'Invalid OTP for mobile signin',
          request,
        );

        throw new UnauthorizedException('Invalid OTP');
      }

      // Log successful login
      await this.prisma.loginActivity.create({
        data: {
          userId: session.userId,
          ipAddress: request.ip,
          userAgent: request.get('user-agent'),
          status: LoginStatusEnum.success,
        },
      });

      const accessToken = await this.authTokenService.signJwtToken(
        session.userId,
        session.user.roleId,
        'mobile',
      );

      // Clean up OTP session
      await this.prisma.otpLogin.delete({ where: { id: dto.sessionToken } });

      const userResp = await this.prisma.user.findFirst({
        where: {
          id: {
            equals: session.userId,
            mode: 'insensitive',
          },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          region: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          district: {
            select: {
              id: true,
              name: true,
            },
          },
          role: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return successResponse({
        message: 'Mobile signin successful',
        data: {
          user: {
            ...userResp,

            role: {
              id: session.user.role.id,
              name: session.user.role.name,
            },
          },
          ...accessToken,
        },
      });
    } catch (error) {
      this.logger.error(
        `Verify mobile signin failed → ${(error as Error).message}`,
        (error as Error).stack,
      );

      handleAppError(error, 'Failed to verify mobile signin');
    }
  }

  async resendOtp(sessionToken: string, request: Request) {
    try {
      const session = await this.prisma.otpLogin.findUnique({
        where: { id: sessionToken },
        include: {
          user: true,
        },
      });

      if (!session) {
        throw new UnauthorizedException('Invalid OTP session');
      }

      const otp = generateOtp();

      await this.prisma.otpLogin.update({
        where: { id: sessionToken },
        data: { otpHash: await argon.hash(otp) },
      });

      // Resend OTP via SMS
      await this.smsService.sendOtp(session.user.phone, otp);

      this.logger.log(
        `OTP for mobile signin resent → phone=${session.user.phone}, sessionId=${session.id}`,
      );

      return successResponse({
        message: 'OTP resent to mobile',
        data: { sessionToken },
      });
    } catch (error) {
      this.logger.error(
        `Resend OTP failed → ${(error as Error).message}`,
        (error as Error).stack,
      );

      handleAppError(error, 'Failed to resend OTP');
    }
  }

  async customerSignup(dto: CustomerSignupDto, request: Request) {
    this.logger.log(`Customer signup attempt → phone=${dto.phone}`);

    try {
      mobileCleanup(dto.phone);

      const existingUser = await this.prisma.user.findFirst({
        where: {
          email: {
            equals: dto.phone,
            mode: 'insensitive',
          },
        },
      });

      if (existingUser) {
        this.logger.warn(
          `Signup failed - email already exists → phone=${dto.phone}`,
        );

        throw new BadRequestException(
          'Account already exists with this phone number',
        );
      }

      const customerRole = await this.prisma.role.findFirst({
        where: {
          name: {
            equals: 'customer',
            mode: 'insensitive',
          },
        },
        select: { id: true },
      });

      const newUser = await this.prisma.user.create({
        data: {
          fullName: dto.fullName,
          phone: dto.phone,
          dateOfBirth: new Date(dto.dateOfBirth),
          gender: dto.gender,
          roleId: customerRole?.id,
          regionId: dto.regionId,
          districtId: dto.districtId,
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          region: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          district: {
            select: {
              id: true,
              name: true,
            },
          },
          role: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      const otpSessionId = await this.generateOtpLoginSession(
        newUser.id,
        newUser.phone,
      );

      this.logger.log(`Customer signup successful → userId=${newUser.id}`);

      return successResponse({
        message: 'Customer created successfully',
        data: {
          user: newUser,
          sessionToken: otpSessionId,
        },
      });
    } catch (error) {
      this.logger.error(
        `Customer signup failed → ${(error as Error).message}`,
        (error as Error).stack,
      );

      handleAppError(error, 'Failed to create customer account');
    }
  }

  // ================================
  // UTILITY: RECORD FAILED LOGIN
  // ================================
  private async recordFailedLogin(
    userId: string | null,
    reason: string,
    request: Request,
  ) {
    await this.prisma.loginActivity.create({
      data: {
        userId,
        ipAddress: request.ip,
        userAgent: request.get('user-agent'),
        status: LoginStatusEnum.failure,
      },
    });
  }

  // ================================
  // UTILITY: NEW DEVICE DETECTION
  // ================================
  private async isNewDevice(userId: string, request: Request) {
    const { device, client } = parseDevice(request.get('user-agent'));

    const lastLogin = await this.prisma.loginActivity.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (!lastLogin) return true;

    const lastDevice = parseDevice(lastLogin.userAgent);
    return lastDevice.device !== device || lastDevice.client !== client;
  }
}
