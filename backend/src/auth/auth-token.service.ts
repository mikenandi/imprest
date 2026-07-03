import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { addDays } from 'date-fns';
import { PrismaService } from '../common/core/prisma/prisma.service';
import { ENV } from '../common/constants/env-name-config';
import { RefreshTokenUtil } from 'src/common/utils/refresh-token-token.util';

@Injectable()
export class AuthTokenService {
  private readonly logger = new Logger(AuthTokenService.name);

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  /**
   * Generate JWT Access Token
   */
  async signJwtToken(
    userId: string,
    role: string,
    platform: 'web' | 'mobile',
  ): Promise<{ accessToken: string }> {
    this.logger.log(`Generating access token for userId=${userId}`);

    const payload = { sub: userId, role, platform };
    const secret = this.config.get<string>(ENV.JWT_SECRET);

    this.logger.debug(`JWT Payload: ${JSON.stringify(payload)}`);

    const token = await this.jwt.signAsync(payload, {
      expiresIn: '365d',
      secret,
    });

    this.logger.log(`Access token successfully generated for userId=${userId}`);
    return { accessToken: token };
  }
}
