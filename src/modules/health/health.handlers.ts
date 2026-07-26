import { db } from '@/db';
import { ApiResponse } from '@/lib/api-response';
import { APP_VERSION } from '@/config/constants';
import { BusinessErrorCode } from '@/lib/error-code';
import type { Handler } from '@/types/hono';
import type { healthRoute, healthReadyRoute } from '@/modules/health/health.routes';

export const healthHandler: Handler<typeof healthRoute> = (c: any) => {
  return ApiResponse.success(c, {
    status: 'ok' as const,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: APP_VERSION,
  });
};

export const healthReadyHandler: Handler<typeof healthReadyRoute> = async (c: any) => {
  try {
    const start = Date.now();
    await db.execute('SELECT 1');
    const elapsed = Date.now() - start;

    return ApiResponse.success(c, {
      status: 'ok' as const,
      database: 'connected' as const,
      latencyMs: elapsed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection failed';
    return ApiResponse.error(c, 503, BusinessErrorCode.INTERNAL, message);
  }
};
