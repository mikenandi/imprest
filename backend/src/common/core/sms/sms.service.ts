import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ENV } from 'src/common/constants/env-name-config';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly smsApiKey: string;
  private readonly smsSecretKey: string;
  private readonly smsApiUrl: string;
  private readonly smsSenderId: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.smsApiKey = this.configService.get<string>(ENV.SMS_API_KEY);
    this.smsSecretKey = this.configService.get<string>(ENV.SMS_SECRET_KEY);
    this.smsApiUrl = this.configService.get<string>(ENV.SMS_API_URL);
    this.smsSenderId = this.configService.get<string>(ENV.SMS_SENDER_ID);
  }

  /**
   * Send SMS to a phone number
   */
  async sendSms(phoneNumber: string, message: string) {
    try {
      const payload = {
        source_addr: this.smsSenderId,
        schedule_time: '',
        encoding: 0,
        message: message,
        recipients: [
          {
            recipient_id: 1,
            dest_addr: this.formatPhoneNumber(phoneNumber),
          },
        ],
      };

      const auth = Buffer.from(
        `${this.smsApiKey}:${this.smsSecretKey}`,
      ).toString('base64');

      const response = await firstValueFrom(
        this.httpService.post(this.smsApiUrl, payload, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${auth}`,
          },
        }),
      );

      this.logger.log(`SMS sent to ${phoneNumber}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to send SMS: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Send OTP SMS
   */
  async sendOtp(phoneNumber: string, otp: string) {
    const message = `Your verification code is: ${otp}. Do not share this code with anyone. This code will expire in 10 minutes.`;
    return this.sendSms(phoneNumber, message);
  }

  /**
   * Format phone number to 255XXXXXXXXX format
   */
  private formatPhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, '');

    if (cleaned.startsWith('0')) {
      cleaned = '255' + cleaned.substring(1);
    } else if (!cleaned.startsWith('255')) {
      cleaned = '255' + cleaned;
    }

    return cleaned;
  }
}
