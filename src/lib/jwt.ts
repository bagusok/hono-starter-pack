import { jwtVerify, SignJWT } from 'jose';
import { env } from '@/config/env';

const getSecret = (): Uint8Array => new TextEncoder().encode(env.JWT_SECRET);

export async function verifyJwt<T = unknown>(token: string): Promise<T> {
  const { payload } = await jwtVerify(token, getSecret(), {
    issuer: env.APP_URL,
    audience: 'hono-starter-pack',
  });
  return payload as T;
}

export async function signJwt(
  payload: Record<string, unknown>,
  expiresIn: string = env.JWT_EXPIRES_IN,
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(env.APP_URL)
    .setAudience('hono-starter-pack')
    .setExpirationTime(expiresIn)
    .sign(getSecret());
}
