import { createRoute, z } from '@hono/zod-openapi';

const TAG = 'Health' as const;

export const healthRoute = createRoute({
  method: 'get',
  path: '/health',
  tags: [TAG],
  summary: 'Health check',
  responses: {
    200: {
      description: 'Server is healthy',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({
              status: z.literal('ok'),
              uptime: z.number(),
              timestamp: z.string(),
              version: z.string(),
            }),
          }),
        },
      },
    },
  },
});

export const healthReadyRoute = createRoute({
  method: 'get',
  path: '/health/ready',
  tags: [TAG],
  summary: 'Readiness check (includes DB ping)',
  responses: {
    200: {
      description: 'Server is ready',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({
              status: z.literal('ok'),
              database: z.literal('connected'),
            }),
          }),
        },
      },
    },
    503: {
      description: 'Server is not ready',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(false),
            error: z.object({
              code: z.string(),
              message: z.string(),
            }),
          }),
        },
      },
    },
  },
});
