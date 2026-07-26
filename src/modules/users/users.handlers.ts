import { listUsers, getUserById, updateUser, deleteUser } from '@/modules/users/users.service';
import { ApiResponse } from '@/lib/api-response';
import { ForbiddenException } from '@/lib/http-exception';
import type { Handler } from '@/types/hono';
import type {
  listUsersRoute,
  getUserRoute,
  updateUserRoute,
  deleteUserRoute,
} from '@/modules/users/users.routes';

export const listUsersHandler: Handler<typeof listUsersRoute> = async (c: any) => {
  const { page, limit } = c.req.valid('query');
  const result = await listUsers({ page, limit });
  return ApiResponse.paginated(c, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
};

export const getUserHandler: Handler<typeof getUserRoute> = async (c: any) => {
  const { id } = c.req.valid('param');
  const user = c.var.user;
  if (user.role !== 'admin' && user.id !== id) {
    throw new ForbiddenException('Cannot access other user profile');
  }
  const result = await getUserById(id);
  return ApiResponse.success(c, result);
};

export const updateUserHandler: Handler<typeof updateUserRoute> = async (c: any) => {
  const { id } = c.req.valid('param');
  const data = c.req.valid('json');
  const user = c.var.user;
  if (user.role !== 'admin' && user.id !== id) {
    throw new ForbiddenException('Cannot update other user profile');
  }
  const result = await updateUser(id, data);
  return ApiResponse.success(c, result);
};

export const deleteUserHandler: Handler<typeof deleteUserRoute> = async (c: any) => {
  const { id } = c.req.valid('param');
  const user = c.var.user;
  if (user.role !== 'admin' && user.id !== id) {
    throw new ForbiddenException('Cannot delete other user');
  }
  const result = await deleteUser(id);
  return ApiResponse.success(c, result);
};
