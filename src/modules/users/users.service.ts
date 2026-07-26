import { eq, count as drizzleCount, ilike } from 'drizzle-orm';
import { db } from '@/db';
import { user as userTable } from '@/db/schema';
import { NotFoundException } from '@/lib/http-exception';

type Pagination = { page: number; limit: number };

export async function listUsers(pagination: Pagination, search?: string) {
  const { page, limit } = pagination;
  const offset = (page - 1) * limit;

  const whereFilter = search ? ilike(userTable.name, `%${search}%`) : undefined;

  const [total] = await db
    .select({ count: drizzleCount() })
    .from(userTable)
    .where(whereFilter);

  const rows = await db
    .select()
    .from(userTable)
    .where(whereFilter)
    .limit(limit)
    .offset(offset)
    .orderBy(userTable.createdAt);

  const totalCount = total?.count ?? 0;

  const items = rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    emailVerified: u.emailVerified,
    image: u.image,
    role: u.role as 'admin' | 'user',
    createdAt: u.createdAt.toISOString(),
  }));

  return { items, total: totalCount, page, limit };
}

export async function getUserById(userId: string) {
  const [u] = await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1);
  if (!u) throw new NotFoundException('User not found');
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    emailVerified: u.emailVerified,
    image: u.image,
    role: u.role as 'admin' | 'user',
    createdAt: u.createdAt.toISOString(),
  };
}

export async function updateUser(userId: string, data: { name?: string; image?: string | null }) {
  const existing = await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1);
  if (!existing[0]) throw new NotFoundException('User not found');

  const values: Record<string, string | null> = {};
  if (data.name !== undefined) values.name = data.name;
  if (data.image !== undefined) values.image = data.image;

  const [updated] = await db
    .update(userTable)
    .set(values)
    .where(eq(userTable.id, userId))
    .returning();

  if (!updated) throw new NotFoundException('User not found');

  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    emailVerified: updated.emailVerified,
    image: updated.image,
    role: updated.role as 'admin' | 'user',
    createdAt: updated.createdAt.toISOString(),
  };
}

export async function deleteUser(userId: string) {
  const [deleted] = await db
    .delete(userTable)
    .where(eq(userTable.id, userId))
    .returning({ id: userTable.id });

  if (!deleted) throw new NotFoundException('User not found');
  return { message: 'User deleted successfully' };
}
