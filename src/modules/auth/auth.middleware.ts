import type { MiddlewareHandler, Context } from 'hono';
import { eq, and, gt } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { verifyJwt } from '@/lib/jwt';
import { db } from '@/db';
import { session as sessionTable } from '@/db/schema';
import { env } from '@/config/env';
import { UnauthorizedException, ForbiddenException } from '@/lib/http-exception';
import type { Variables, AuthUser } from '@/types/hono';

async function getSessionFromBearer(headers: Headers) {
  return auth.api.getSession({
    headers,
    query: { disableCookieCache: true },
  });
}

async function getSessionFromJwt(token: string) {
  const payload = await verifyJwt<{ sub: string; role?: string }>(token);

  const [sess] = await db
    .select()
    .from(sessionTable)
    .where(and(
      eq(sessionTable.token, token),
      gt(sessionTable.expiresAt, new Date()),
    ))
    .limit(1);

  if (!sess) {
    throw new UnauthorizedException('Session revoked or expired');
  }

  return {
    id: payload.sub,
    role: payload.role ?? 'user',
  };
}

export const authGuard: MiddlewareHandler<{ Variables: Variables }> = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedException('Missing or invalid Authorization header');
  }

  const token = authHeader.slice(7);

  try {
    if (env.AUTH_MODE === 'jwt') {
      const { id, role } = await getSessionFromJwt(token);
      c.set('user', { id, email: '', role });
    } else {
      const session = await getSessionFromBearer(c.req.raw.headers);
      if (!session) {
        throw new UnauthorizedException('Invalid or revoked session');
      }
      c.set('user', {
        id: session.user.id,
        email: session.user.email,
        role: (session.user as any).role ?? 'user',
      });
    }
    await next();
  } catch (err) {
    if (err instanceof UnauthorizedException) throw err;
    throw new UnauthorizedException('Authentication failed');
  }
};

export function requireRole(...roles: string[]): MiddlewareHandler<{ Variables: Variables }> {
  return async (c, next) => {
    const user = c.var.user;
    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    await next();
  };
}

export function getUser(c: Context<{ Variables: Variables }>): AuthUser {
  const user = c.var.user;
  if (!user) throw new UnauthorizedException('User not authenticated');
  return user;
}
