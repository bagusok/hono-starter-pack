import type { RouteHandler } from '@hono/zod-openapi';
import type { Logger } from 'pino';

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

export type Variables = {
  requestId: string;
  logger: Logger;
  user?: AuthUser;
};

export type Handler<R> = RouteHandler<R, { Variables: Variables }>;
