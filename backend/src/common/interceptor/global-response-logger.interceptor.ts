import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable()
export class ResponseLoggerInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResponseLoggerInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const { method, url, ip, headers, user, body } = request;

    const requestId =
      headers['x-request-id'] ||
      `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const startTime = Date.now();

    return next.handle().pipe(
      map((responseBody) => {
        const duration = `${Date.now() - startTime}ms`;

        const logPayload = {
          requestId,
          timestamp: new Date().toISOString(),
          method,
          url,
          ip,
          statusCode: response.statusCode,
          duration,
          userId: user?.id ?? 'anonymous',
          requestBody: this.maskAndTrim(body),
          responseBody: this.maskAndTrim(responseBody),
        };

        this.logger.verbose(
          `[${requestId}] SUCCESS: ${method} ${url} ${response.statusCode} (${duration})`,
        );
        this.logger.verbose(JSON.stringify(logPayload, null, 2));

        return responseBody;
      }),

      catchError((error) => {
        const duration = `${Date.now() - startTime}ms`;
        const status = error?.status ?? error?.statusCode ?? 500;

        const errorPayload = {
          message: error?.message,
          response: error?.response,
          stack: error?.stack,
        };

        this.logger.error(
          `[${requestId}] ERROR: ${method} ${url} ${status} (${duration})`,
        );
        this.logger.error(
          JSON.stringify(
            {
              requestId,
              timestamp: new Date().toISOString(),
              method,
              url,
              ip,
              statusCode: status,
              duration,
              userId: user?.id ?? 'anonymous',
              error: this.maskAndTrim(errorPayload),
            },
            null,
            2,
          ),
        );

        return throwError(() => error);
      }),
    );
  }

  // 🔐 Mask sensitive fields + 🖼️ trim base64 images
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
        'authorization',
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

  // Extract mime + base64 body
  private extractBase64(value: string): { mime: string; base64: string } {
    const [meta, base64] = value.split(',');
    const mime = meta.split(':')[1].split(';')[0];

    return { mime, base64 };
  }
}
