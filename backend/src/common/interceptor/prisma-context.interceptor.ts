import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { prismaContext } from '../utils/prisma-context.store.util';

@Injectable()
export class PrismaContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return prismaContext.run(
      {
        userId: user?.id,
        organizationId: user?.organizationId,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
      },
      () => next.handle(),
    );
  }
}
