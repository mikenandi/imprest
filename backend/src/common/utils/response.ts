interface BaseResponseInput {
  message?: string;
  data?: any;
}

interface SuccessResponseInput extends BaseResponseInput {
  meta?: Record<string, any> | null;
}

interface ErrorResponseInput {
  message?: string;
  error?: any;
}

interface PrismaErrorResponseInput {
  message?: string;
  error?: any;
}

export const successResponse = ({
  data = null,
  message = 'operation successful',
  meta = null,
}: SuccessResponseInput) => ({
  success: true,
  message,
  data,
  ...(meta && { meta }),
});

export const dataRetrievalResponse = ({
  data = null,
  message = 'data retrieved successfully',
  meta = null,
}: SuccessResponseInput) => ({
  success: true,
  message,
  data,
  ...(meta && { meta }),
});

export const createdResponse = ({
  data = null,
  message = 'resource created successfully',
}: BaseResponseInput) => ({
  success: true,
  message,
  data,
});

export const updatedResponse = ({
  data = null,
  message = 'resource updated successfully',
}: BaseResponseInput) => ({
  success: true,
  message,
  data,
});

export const deletedResponse = ({
  data = null,
  message = 'resource deleted successfully',
}: BaseResponseInput = {}) => ({
  success: true,
  message,
  data,
});

export const errorResponse = ({
  message = 'operation failed',
  error = null,
}: ErrorResponseInput) => ({
  success: false,
  message,
  ...(error && { error }),
});

export const prismaErrorResponse = ({
  message = 'database operation failed',
  error = null,
}: PrismaErrorResponseInput) => ({
  success: false,
  message,
  error,
});

export const notFoundResponse = ({
  message = 'resource not found',
  error = null,
}: ErrorResponseInput) => ({
  success: false,
  message,
  error,
});

export const BadRequestResponse = ({
  message = 'Bad request',
  error = null,
}: ErrorResponseInput) => ({
  success: false,
  message,
  error,
});

export const UnauthorizedRequestResponse = ({
  message = 'Failed to authenticate user',
  error = null,
}: ErrorResponseInput) => ({
  success: false,
  message,
  error,
});
