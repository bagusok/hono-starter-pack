import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { user as userTable } from '@/db/schema';
import { UnauthorizedException } from '@/lib/http-exception';

export async function getMe(userId: string) {
  const [u] = await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1);
  if (!u) throw new UnauthorizedException('User not found');
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    emailVerified: u.emailVerified,
    image: u.image,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
  };
}
