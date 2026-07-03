// decorators/admin.decorator.ts
import { applyDecorators, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../guard/admin.guard';

export function Admin() {
  return applyDecorators(UseGuards(AdminGuard));
}
