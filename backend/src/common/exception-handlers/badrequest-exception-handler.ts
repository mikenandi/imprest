import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(BadRequestException)
export class BadRequestFilter implements ExceptionFilter {
  private readonly logger = new Logger(BadRequestFilter.name);

  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const statusCode = HttpStatus.BAD_REQUEST;
    const responseBody = exception.getResponse() as any;
    const exceptionMessage = exception.message;

    // Extract validation errors if they exist
    const validationErrors = responseBody.message;

    // Create structured log object
    const logObject = {
      timestamp: new Date().toISOString(),
      statusCode,
      path: request.url,
      method: request.method,
      message: exceptionMessage,
      validationErrors: Array.isArray(validationErrors)
        ? validationErrors
        : [validationErrors],
      userAgent: request.headers?.['user-agent'],
      ip: request.headers?.['x-forwarded-for'],
      body: this.sanitizeBody(request.body), // Be careful with sensitive data
    };

    // Log with appropriate context
    if (Array.isArray(validationErrors) && validationErrors.length > 0) {
      this.logger.warn(
        `Validation failed for ${request.method} ${request.url} - ${validationErrors.length} error(s)`,
        {
          context: 'Validation',
          errors: validationErrors,
          path: request.url,
          method: request.method,
          statusCode,
        },
      );
    } else {
      this.logger.warn(
        `Bad request for ${request.method} ${request.url}: ${exceptionMessage}`,
        {
          context: 'BadRequest',
          path: request.url,
          method: request.method,
          statusCode,
        },
      );
    }

    // Also log full details at debug level
    this.logger.debug('Bad request details:', logObject);

    // Prepare response
    delete responseBody['statusCode'];
    responseBody['success'] = false;

    response.status(statusCode).json({
      ...responseBody,
      error: responseBody.error || 'Bad Request',
      timestamp: new Date().toISOString(),
    });
  }

  private sanitizeBody(body: any): any {
    if (!body) return body;

    const sensitiveFields = [
      'password',
      'token',
      'secret',
      'creditCard',
      'ssn',
      'cvv',
    ];
    const sanitized = { ...body };

    sensitiveFields.forEach((field) => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });

    return sanitized;
  }
}
