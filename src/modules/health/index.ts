import { OpenAPIHono } from '@hono/zod-openapi';
import { healthRoute, healthReadyRoute } from '@/modules/health/health.routes';
import { healthHandler, healthReadyHandler } from '@/modules/health/health.handlers';

const app = new OpenAPIHono();

app.openapi(healthRoute, healthHandler);
app.openapi(healthReadyRoute, healthReadyHandler);

export default app;
