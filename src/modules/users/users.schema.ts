import { z } from '@hono/zod-openapi';
import { UserResponseSchema } from '@/modules/auth/auth.schema';

export const UpdateUserSchema = z.object({
  name: z.string().min(1).max(255).optional().openapi({ example: 'Jane Doe' }),
  image: z.string().url().nullable().optional().openapi({ example: 'https://example.com/avatar.png' }),
});

export const UsersListResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(UserResponseSchema),
  meta: z.object({
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
  }),
});
