import { z } from '@hono/zod-openapi';

export const UserResponseSchema = z
  .object({
    id: z.string().openapi({ example: '550e8400-e29b-41d4-a716-446655440000' }),
    name: z.string().openapi({ example: 'John Doe' }),
    email: z.string().email().openapi({ example: 'john@example.com' }),
    emailVerified: z.boolean().openapi({ example: true }),
    image: z.string().nullable().openapi({ example: 'https://example.com/avatar.png' }),
    role: z.enum(['admin', 'user']).openapi({ example: 'user' }),
    createdAt: z.string().openapi({ example: '2026-07-20T12:00:00.000Z' }),
  })
  .openapi('User');

export const MeResponseSchema = UserResponseSchema;
