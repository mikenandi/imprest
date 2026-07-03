import { Prisma } from 'prisma/generated/prisma/client';
import { formatValidationErrorUtil } from './format-validation-error-msg.util';

/**
 * Utility function to parse Prisma errors and return a standardized error object.
 * This helps in providing user-friendly messages for common database-related issues.
 *
 * @param error The unknown error object caught in a try-catch block.
 * @returns An object with `error` (a standardized code) and `message` (a user-friendly description),
 * or `null` if the error is not a recognized Prisma error.
 */

export function handlePrismaErrorUtil(
  error: unknown,
): { error: string; message: string } | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        const target = (error.meta?.target as string[] | undefined)?.join(', ');
        return {
          error: 'duplicate_value',
          message: `That ${target || 'value'} is already in use.`,
        };

      case 'P2003':
        const field = error.meta?.field_name as string | undefined;
        let item = 'related item';
        if (field) {
          item = field.replace(/Id$/, '').toLowerCase() || 'related item';
        }
        return {
          error: 'record_not_found',
          message: `The ${item} you tried to link does not exist.`,
        };

      case 'P2004':
        return {
          error: 'constraint_failed',
          message: `A data constraint was violated. Please check your input.`,
        };

      case 'P2025':
        return {
          error: 'record_not_found',
          message:
            'The requested item could not be found or is already deleted.',
        };

      case 'P2000':
        return {
          error: 'value_too_long',
          message: `One of the input values is too long.`,
        };

      case 'P2010':
        return {
          error: 'query_failed',
          message: `Something went wrong while processing your request.`,
        };

      case 'P2023':
        return {
          error: 'invalid_input',
          message: `Some of the submitted data is invalid.`,
        };

      case 'P2026':
        return {
          error: 'unsupported_feature',
          message: `This operation is not supported.`,
        };

      case 'P2027':
        return {
          error: 'database_error',
          message: `A server error occurred while processing your request.`,
        };

      default:
        return {
          error: 'server_error',
          message: `Something went wrong. Please try again later.`,
        };
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      error: 'validation_error',
      message: formatValidationErrorUtil(error.message),
    };
  }

  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    return {
      error: 'unknown_error',
      message: `Something went wrong. Please try again.`,
    };
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return {
      error: 'server_error',
      message: `The service is temporarily unavailable.`,
    };
  }

  if (error instanceof Prisma.PrismaClientRustPanicError) {
    return {
      error: 'internal_error',
      message: `Unexpected error occurred. Please contact support.`,
    };
  }

  return null;
}
