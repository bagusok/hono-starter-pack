import { authGuard, requireRole } from "@/modules/auth/auth.middleware";
import { UserResponseSchema } from "@/modules/auth/auth.schema";
import {
  UpdateUserSchema,
  UsersListResponseSchema,
} from "@/modules/users/users.schema";
import {
  ErrorResponseSchema,
  PaginationQuerySchema,
  createSuccessResponseSchema,
} from "@/schemas/common";
import { createRoute, z } from "@hono/zod-openapi";

const TAG = "Users" as const;
const UserSuccessResponse = createSuccessResponseSchema(UserResponseSchema);

const UserParamsSchema = z.object({
  id: z
    .string()
    .uuid()
    .openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
});

export const listUsersRoute = createRoute({
  method: "get",
  path: "/users",
  tags: [TAG],
  summary: "List all users (admin only)",
  security: [{ bearerAuth: [] }],
  middleware: [authGuard, requireRole("admin")],
  request: { query: PaginationQuerySchema },
  responses: {
    200: {
      description: "List of users",
      content: { "application/json": { schema: UsersListResponseSchema } },
    },
    401: {
      description: "Unauthorized",
      content: { "application/json": { schema: ErrorResponseSchema } },
    },
    403: {
      description: "Forbidden",
      content: { "application/json": { schema: ErrorResponseSchema } },
    },
  },
});

export const getUserRoute = createRoute({
  method: "get",
  path: "/users/{id}",
  tags: [TAG],
  summary: "Get user by ID",
  security: [{ bearerAuth: [] }],
  middleware: [authGuard],
  request: { params: UserParamsSchema },
  responses: {
    200: {
      description: "User details",
      content: { "application/json": { schema: UserSuccessResponse } },
    },
    404: {
      description: "User not found",
      content: { "application/json": { schema: ErrorResponseSchema } },
    },
  },
});

export const updateUserRoute = createRoute({
  method: "patch",
  path: "/users/{id}",
  tags: [TAG],
  summary: "Update user",
  security: [{ bearerAuth: [] }],
  middleware: [authGuard],
  request: {
    params: UserParamsSchema,
    body: { content: { "application/json": { schema: UpdateUserSchema } } },
  },
  responses: {
    200: {
      description: "User updated",
      content: { "application/json": { schema: UserSuccessResponse } },
    },
    404: {
      description: "User not found",
      content: { "application/json": { schema: ErrorResponseSchema } },
    },
  },
});

export const deleteUserRoute = createRoute({
  method: "delete",
  path: "/users/{id}",
  tags: [TAG],
  summary: "Delete user",
  security: [{ bearerAuth: [] }],
  middleware: [authGuard],
  request: { params: UserParamsSchema },
  responses: {
    200: {
      description: "User deleted",
      content: {
        "application/json": {
          schema: z.object({
            success: z.literal(true),
            data: z.object({ message: z.string() }),
          }),
        },
      },
    },
    404: {
      description: "User not found",
      content: { "application/json": { schema: ErrorResponseSchema } },
    },
  },
});
