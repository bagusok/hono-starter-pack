import { OpenAPIHono } from '@hono/zod-openapi';
import { meRoute } from '@/modules/auth/auth.routes';
import { meHandler } from '@/modules/auth/auth.handlers';

const app = new OpenAPIHono();

app.openapi(meRoute, meHandler);

export default app;
