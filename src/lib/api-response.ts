import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { BusinessErrorCode } from '@/lib/error-code';

export type SuccessResponse<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
};

export type ErrorResponse = {
  success: false;
  error: {
    code: BusinessErrorCode;
    message: string;
    details?: unknown;
  };
};

export type PaginatedResponse<T> = SuccessResponse<T[]> & {
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export class ApiResponse {
  static success<T>(c: Context, data: T, status: ContentfulStatusCode = 200): any {
    return c.json({ success: true, data }, status);
  }

  static paginated<T>(
    c: Context,
    items: T[],
    meta: { total: number; page: number; limit: number },
  ): any {
    return c.json(
      {
        success: true,
        data: items,
        meta: { ...meta, totalPages: Math.ceil(meta.total / meta.limit) },
      },
      200,
    );
  }

  static error(
    c: Context,
    status: ContentfulStatusCode,
    code: BusinessErrorCode,
    message: string,
    details?: unknown,
  ): any {
    const body: ErrorResponse = { success: false, error: { code, message } };
    if (details !== undefined) body.error.details = details;
    return c.json(body, status);
  }
}
