import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { APP_ROLES } from 'src/common/constants/app-roles';

@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.role?.name !== APP_ROLES.SuperAdmin) {
      throw new ForbiddenException('Super Admin access required');
    }

    return true;
  }
}
