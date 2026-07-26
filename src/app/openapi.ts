import { apiReference } from '@scalar/hono-api-reference';
import { APP_NAME, APP_VERSION } from '@/config/constants';

export function setupOpenApi(app: any) {
  app.doc('/doc', {
    openapi: '3.1.0',
    info: {
      title: APP_NAME,
      version: APP_VERSION,
      description: 'Modular monolith starter pack built with Hono, Zod OpenAPI, Drizzle ORM, and Neon PostgreSQL.',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  });

  app.get(
    '/scalar',
    apiReference({
      url: '/doc',
      darkMode: true,
    }),
  );
}
