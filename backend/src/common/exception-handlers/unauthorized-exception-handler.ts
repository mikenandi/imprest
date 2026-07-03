import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { ResponseMsg } from '../constants/response-msg';

@Catch(UnauthorizedException)
export class UnauthorizedRequestFilter implements ExceptionFilter {
  private readonly logger = new Logger(UnauthorizedRequestFilter.name);

  catch(exception: UnauthorizedException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const statusCode = HttpStatus.UNAUTHORIZED;
    const bodyMessage = exception.getResponse()['message'];
    const clientIp = request.ip || request.socket?.remoteAddress || 'unknown';

    // Improved single log line with key info
    this.logger.warn(
      `UNAUTHORIZED: ${request.method} ${request.path} | Client: ${clientIp} | Reason: ${bodyMessage}`,
    );

    response.status(statusCode).json({
      success: false,
      message: bodyMessage || ResponseMsg.UNAUTHORIZED,
      error: null,
    });
  }
}
