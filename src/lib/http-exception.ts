import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { BusinessErrorCode } from '@/lib/error-code';
import type { ZodError } from 'zod';

export class HttpException extends Error {
  public readonly statusCode: ContentfulStatusCode;
  public readonly code: BusinessErrorCode;
  public readonly details?: unknown;

  constructor(
    statusCode: ContentfulStatusCode,
    code: BusinessErrorCode,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'HttpException';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundException extends HttpException {
  constructor(message = 'Resource not found') {
    super(404, 'NOT_FOUND', message);
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized') {
    super(401, 'UNAUTHORIZED', message);
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Forbidden') {
    super(403, 'FORBIDDEN', message);
  }
}

export class ConflictException extends HttpException {
  constructor(message = 'Resource already exists') {
    super(409, 'CONFLICT', message);
  }
}

export class ValidationException extends HttpException {
  constructor(message = 'Validation failed', details?: unknown) {
    super(422, 'VALIDATION_ERROR', message, details);
  }
}

export function formatZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
    code: issue.code,
  }));
}
