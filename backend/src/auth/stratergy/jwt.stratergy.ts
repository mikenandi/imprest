import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ENV } from 'src/common/constants/env-name-config';
import { PrismaService } from 'src/common/core/prisma/prisma.service';

@Injectable()
export class JwtStratergy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get(ENV.JWT_SECRET),
    });
  }

  async validate(payload: {
    sub: string;
    role: string;
    platform: 'web' | 'mobile';
    iat: number;
    exp: number;
  }) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: payload.sub,
      },
      include: {
        role: true,
      },
    });

    user['platform'] = payload.platform;

    delete user.passwordHash;

    return user;
  }
}
