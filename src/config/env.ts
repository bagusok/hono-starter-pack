import { z } from '@hono/zod-openapi';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('debug'),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('15m'),
  BETTER_AUTH_SECRET: z.string().min(16),
  APP_URL: z.string().url().default('http://localhost:3000'),
  AUTH_MODE: z.enum(['bearer', 'jwt']).default('bearer'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
});

type Env = z.infer<typeof envSchema>;

let cached_: Env | null = null;

function getEnv(): Env {
  if (!cached_) {
    if (process.env.NODE_ENV === 'test') {
      cached_ = envSchema.parse({
        NODE_ENV: 'test',
        DATABASE_URL: process.env.DATABASE_URL ?? 'postgresql://test:test@localhost:5432/test',
        JWT_SECRET: process.env.JWT_SECRET ?? 'test-secret-key-16-chars!!',
        BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? 'test-better-auth-secret-16-chars!',
        APP_URL: process.env.APP_URL ?? 'http://localhost:3000',
      });
    } else {
      const parsed = envSchema.safeParse(process.env);
      if (!parsed.success) {
        console.error('Invalid environment variables:\n');
        const details = parsed.error.issues
          .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
          .join('\n');
        console.error(details);
        console.error('\nCheck your .env file or environment variables.');
        process.exit(1);
      }
      cached_ = parsed.data;
    }
  }
  return cached_;
}

export const env = new Proxy({} as Env, {
  get(_, prop: string | symbol) {
    return getEnv()[prop as keyof Env];
  },
  ownKeys() {
    return Reflect.ownKeys(getEnv());
  },
  getOwnPropertyDescriptor() {
    return { configurable: true, enumerable: true };
  },
});

export type { Env };
