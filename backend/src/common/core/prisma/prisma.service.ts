import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { auditLogExtension } from '@explita/prisma-audit-log';
import { ENV } from 'src/common/constants/env-name-config';
import { prismaContext } from 'src/common/utils/prisma-context.store.util';
import { PrismaClient } from 'prisma/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor(private config: ConfigService) {
    const connectionString = config.get<string>(ENV.DATABASE_URL);

    const adapter = new PrismaPg({ connectionString });
    super({
      adapter,
      log: ['error'],
    });
  }

  async onModuleInit() {
    const extended = this.$extends(
      auditLogExtension({
        includeModels: ['User', 'Loan'],

        getContext: () => {
          const ctx = prismaContext.getStore();

          return {
            userId: ctx?.userId ?? 'ANONYMOUS',
            organizationId: ctx?.organizationId ?? null,
            ipAddress: ctx?.ipAddress,
            userAgent: ctx?.userAgent,
            metadata: {
              userAgent: ctx?.userAgent,
            },
          };
        },

        maskFields: ['password', 'token', 'refreshToken'],
        maskValue: '[REDACTED]',

        skip: ({ model }) => model === 'AuditLog',
      }),
    );

    Object.assign(this, extended);

    await this.$connect();
  }

  async cleanDB() {
    return this.$transaction([]);
  }
}
