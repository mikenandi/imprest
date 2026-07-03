// decorators/super-admin.decorator.ts
import { applyDecorators, UseGuards } from '@nestjs/common';
import { SuperAdminGuard } from '../guard/superadmin.guard';

export function SuperAdmin() {
  return applyDecorators(UseGuards(SuperAdminGuard));
}
