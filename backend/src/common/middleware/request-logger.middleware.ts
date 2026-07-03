import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const { ip, method, originalUrl, headers, body } = request;
    const userAgent = request.get('user-agent') || '';

    // 🔹 Basic request log
    this.logger.verbose(
      `Incoming Request -> Method: ${method} | URL: ${originalUrl} | User-Agent: ${userAgent} | IP: ${ip}`,
    );

    // 🔐 Safe headers
    const safeHeaders = this.removeSensitiveHeaders(headers);
    this.logger.verbose(
      `Request Headers -> ${JSON.stringify(safeHeaders, null, 2)}`,
    );

    // 📦 Request payload (trim base64 images)
    if (body && Object.keys(body).length > 0) {
      const safeBody = this.maskAndTrim(body);
      this.logger.verbose(
        `Request Payload -> ${JSON.stringify(safeBody, null, 2)}`,
      );
    }

    next();
  }

  // 🔐 Remove sensitive headers
  private removeSensitiveHeaders(headers: Record<string, any>) {
    const filtered = { ...headers };

    delete filtered['authorization'];
    delete filtered['cookie'];

    return filtered;
  }

  // 🔥 Mask secrets + 🖼️ trim base64 images
  private maskAndTrim(data: any): any {
    if (data === null || data === undefined) return data;

    if (Array.isArray(data)) {
      return data.map((item) => this.maskAndTrim(item));
    }

    if (typeof data === 'object') {
      const clone: any = {};

      const SENSITIVE_KEYS = [
        'accessToken',
        'refreshToken',
        'token',
        'password',
        'passwordHash',
        'pin',
        'otp',
        'secret',
        'apiKey',
        'privateKey',
      ];

      for (const key of Object.keys(data)) {
        if (SENSITIVE_KEYS.includes(key)) {
          clone[key] = '***MASKED***';
        } else {
          clone[key] = this.maskAndTrim(data[key]);
        }
      }

      return clone;
    }

    // 🖼️ Base64 image detection
    if (typeof data === 'string' && this.isBase64Image(data)) {
      const { mime, base64 } = this.extractBase64(data);

      return {
        base64Image: true,
        mime,
        preview: base64.slice(0, 64) + '...',
        length: base64.length,
      };
    }

    return data;
  }

  // Detect base64 image strings
  private isBase64Image(value: string): boolean {
    return /^data:image\/(png|jpg|jpeg|gif|webp|svg\+xml);base64,/.test(value);
  }

  // Extract mime + base64 content
  private extractBase64(value: string): { mime: string; base64: string } {
    const [meta, base64] = value.split(',');
    const mime = meta.split(':')[1].split(';')[0];

    return { mime, base64 };
  }
}
