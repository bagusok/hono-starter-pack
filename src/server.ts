import { serve } from '@hono/node-server';
import { env } from '@/config/env';
import { logger } from '@/lib/logger';
import { app } from '@/app/index';
import { setupOpenApi } from '@/app/openapi';

setupOpenApi(app);

const server = serve(
  {
    fetch: app.fetch,
    port: env.PORT,
  },
  (info) => {
    logger.info({ port: info.port, env: env.NODE_ENV }, `Server started on http://localhost:${info.port}`);
    logger.info(`API docs available at http://localhost:${info.port}/scalar`);
    logger.info(`OpenAPI spec at http://localhost:${info.port}/doc`);
  },
);

const gracefulShutdown = (signal: string) => {
  logger.info({ signal }, 'Received shutdown signal');
  server.close((err) => {
    if (err) {
      logger.error({ err }, 'Error during shutdown');
      process.exit(1);
    }
    logger.info('Server closed gracefully');
    process.exit(0);
  });
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
