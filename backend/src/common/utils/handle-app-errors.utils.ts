import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { handlePrismaErrorUtil } from './handle-prisma-errors.utils';
import {
  BadRequestResponse,
  notFoundResponse,
  prismaErrorResponse,
  UnauthorizedRequestResponse,
} from './response';
import { Prisma } from 'prisma/generated/prisma/client';

/**
 * Handles all common application and Prisma errors,
 * and throws appropriate NestJS exceptions with consistent error structure.
 *
 * @param error The caught error object
 * @param context Short description of what operation failed (e.g., 'creating user profile')
 */
export function handleAppError(error: unknown, context?: string): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientValidationError ||
    error instanceof Prisma.PrismaClientUnknownRequestError ||
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  ) {
    const prisma_error = handlePrismaErrorUtil(error);
    throw new BadRequestException(prismaErrorResponse(prisma_error));
  }

  if (error instanceof NotFoundException) {
    throw new NotFoundException(
      notFoundResponse({
        message: error.message ?? 'Resource not found',
        error,
      }),
    );
  }

  if (error instanceof BadRequestException) {
    throw new BadRequestException(
      BadRequestResponse({
        message: error.message ?? 'Bad request',
      }),
    );
  }

  if (error instanceof UnauthorizedException) {
    throw new UnauthorizedException(
      UnauthorizedRequestResponse({
        message: error.message ?? 'Failed to authenticate user',
      }),
    );
  }

  throw new InternalServerErrorException(
    BadRequestResponse({
      message: `Failed to ${context}`,
      error: JSON.stringify(error),
    }),
  );
}
