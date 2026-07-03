import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../core/prisma/prisma.service';

@Injectable()
export class PrismaContextMiddleware implements NestMiddleware {
  private readonly logger = new Logger(PrismaContextMiddleware.name);

  constructor(private readonly prisma: PrismaService) {}

  use(req: Request, _: Response, next: NextFunction) {
    // @ts-ignore
    const userId = req.user?.id;
    // @ts-ignore
    const organizationId = req.user?.organizationId;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    // this.logger.log(`Request IP: ${ipAddress}`);
    // this.logger.log(`User Agent: ${userAgent}`);
    // this.logger.log(`User ID: ${userId}`);
    // this.logger.log(`Organization ID: ${organizationId}`);

    // this.prisma.setContext({
    //   userId,
    //   organizationId,
    //   ipAddress,
    //   userAgent,
    // });

    next();
  }
}
