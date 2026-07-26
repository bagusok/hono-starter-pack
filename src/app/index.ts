import { OpenAPIHono } from '@hono/zod-openapi';
import type { Variables } from '@/types/hono';
import { secureHeaders } from 'hono/secure-headers';
import { cors } from 'hono/cors';
import { compress } from 'hono/compress';
import { env } from '@/config/env';
import { logger } from '@/lib/logger';
import { ApiResponse } from '@/lib/api-response';
import { HttpException, formatZodError } from '@/lib/http-exception';
import { BusinessErrorCode } from '@/lib/error-code';
import type { ErrorResponse } from '@/lib/api-response';
import { API_PREFIX } from '@/config/constants';
import { auth } from '@/lib/auth';
import healthApp from '@/modules/health';
import authApp from '@/modules/auth';
import usersApp from '@/modules/users';

const app = new OpenAPIHono<{ Variables: Variables }>({
  defaultHook: (result, c) => {
    if (!result.success) {
      const body: ErrorResponse = {
        success: false,
        error: {
          code: BusinessErrorCode.VALIDATION_ERROR,
          message: 'Request validation failed',
          details: formatZodError(result.error),
        },
      };
      return c.json(body, 422);
    }
  },
});

app.use(compress());
app.use(secureHeaders());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  }),
);

app.use(async (c, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  logger.info({ method: c.req.method, path: c.req.path, status: c.res.status, ms }, 'request');
});

app.onError((err, c) => {
  if (err instanceof HttpException) {
    return ApiResponse.error(c, err.statusCode, err.code, err.message, err.details);
  }

  logger.error({ err, requestId: c.var.requestId }, 'Unhandled error');
  return ApiResponse.error(c, 500, BusinessErrorCode.INTERNAL, 'Internal server error');
});

app.notFound((c) => {
  return ApiResponse.error(c, 404, BusinessErrorCode.NOT_FOUND, `Route ${c.req.method} ${c.req.path} not found`);
});

app.on(['POST', 'GET'], '/api/auth/*', (c) => auth.handler(c.req.raw));

app.route(API_PREFIX, healthApp);
app.route(API_PREFIX, authApp);
app.route(API_PREFIX, usersApp);

export { app };
