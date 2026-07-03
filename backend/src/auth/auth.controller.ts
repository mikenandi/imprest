import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MobileSigninDto, SigninDto, VerifyOtpDto } from './dto/signin.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Request } from 'express';
import { CustomerSignupDto } from './dto/signup.dto';

@ApiTags('Auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login' })
  @Post('signin')
  @ApiResponse({ status: 200, description: 'User has signed in' })
  @ApiResponse({ status: 403, description: 'Forbidden exception' })
  async signin(@Body() signInDto: SigninDto, @Req() request: Request) {
    return await this.authService.signin(signInDto, request);
  }

  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mobile signin with OTP' })
  @Post('mobile-signin')
  @ApiResponse({ status: 200, description: 'OTP sent to mobile' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async mobileSignin(@Body() dto: MobileSigninDto, @Req() request: Request) {
    return await this.authService.mobileSignin(dto, request);
  }

  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP for mobile signin' })
  @Post('verify-otp')
  @ApiResponse({ status: 200, description: 'OTP verified successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto, @Req() request: Request) {
    return await this.authService.verifyOtp(verifyOtpDto, request);
  }

  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @Post('resend-otp')
  @ApiResponse({ status: 200, description: 'OTP resent to mobile' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async resendOtp(
    @Body() inputs: { sessionToken: string },
    @Req() request: Request,
  ) {
    return await this.authService.resendOtp(inputs.sessionToken, request);
  }

  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Customer signup' })
  @Post('customer_signup')
  @ApiResponse({ status: 201, description: 'Customer created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async signup(@Body() dto: CustomerSignupDto, @Req() request: Request) {
    return await this.authService.customerSignup(dto, request);
  }
}
