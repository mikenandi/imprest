import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import * as basicAuth from 'express-basic-auth';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ENV } from 'src/common/constants/env-name-config';
import { AppConfig } from 'src/common/constants/app-config';

@Global()
@Module({
  imports: [
    ConfigModule,

    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          url: configService.get<string>(
            ENV.REDIS_URL,
            'redis://localhost:6379',
          ),
        },
        defaultJobOptions: {
          attempts: 5,
          removeOnComplete: true,
          removeOnFail: true,
        },
      }),
      inject: [ConfigService],
    }),

    // BullModule.registerQueue({
    //   name: APP_QUEUE.RECEIPT_VERIFICATION,
    //   defaultJobOptions: {
    //     backoff: {
    //       type: 'exponential',
    //       delay: 5000,
    //     },
    //     attempts: 5,
    //     removeOnComplete: true,
    //     removeOnFail: true,
    //   },
    // }),

    // BullModule.registerQueue({
    //   name: APP_QUEUE.EMAIL_QUEUE,
    //   defaultJobOptions: {
    //     backoff: {
    //       type: 'exponential',
    //       delay: 5000,
    //     },
    //     attempts: 3,
    //     removeOnComplete: true,
    //     removeOnFail: false,
    //   },
    // }),

    BullBoardModule.forRoot({
      route: AppConfig.BULL_MQ_PREFIX,
      adapter: ExpressAdapter,
      // @ts-ignore
      middleware: basicAuth({
        challenge: true,
        users: { admin: 'bullpassword' },
      }),
    }),

    // BullBoardModule.forFeature({
    //   name: APP_QUEUE.RECEIPT_VERIFICATION,
    //   adapter: BullMQAdapter,
    // }),

    // BullBoardModule.forFeature({
    //   name: APP_QUEUE.RECEIPT_PDF_DOWNLOAD,
    //   adapter: BullMQAdapter,
    // }),
    // BullBoardModule.forFeature({
    //   name: APP_QUEUE.EMAIL_QUEUE,
    //   adapter: BullMQAdapter,
    // }),
  ],
  exports: [BullModule],
})
export class BullmqModule {}
