import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (
      !user ||
      typeof user.role?.name !== 'string' ||
      !user.role.name.includes('ADMIN')
    ) {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}
