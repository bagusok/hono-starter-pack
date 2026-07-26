import { createRoute } from '@hono/zod-openapi';
import { UserResponseSchema } from '@/modules/auth/auth.schema';
import { ErrorResponseSchema, createSuccessResponseSchema } from '@/schemas/common';
import { authGuard } from '@/modules/auth/auth.middleware';

const TAG = 'Auth' as const;
const MeSuccessResponse = createSuccessResponseSchema(UserResponseSchema);

export const meRoute = createRoute({
  method: 'get',
  path: '/auth/me',
  tags: [TAG],
  summary: 'Get current user profile',
  security: [{ bearerAuth: [] }],
  middleware: [authGuard],
  responses: {
    200: {
      description: 'Current user profile',
      content: { 'application/json': { schema: MeSuccessResponse } },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});
