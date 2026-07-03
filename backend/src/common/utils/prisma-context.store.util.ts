import { AsyncLocalStorage } from 'node:async_hooks';

export interface PrismaRequestContext {
  userId?: string;
  organizationId?: string;
  ipAddress?: string;
  userAgent?: string;
}

export const prismaContext = new AsyncLocalStorage<PrismaRequestContext>();
