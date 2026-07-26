import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { env } from '@/config/env';
import * as schema from '@/db/schema';

let dbInstance: ReturnType<typeof drizzle> | null = null;

function createDb() {
  if (!dbInstance) {
    const client = postgres(env.DATABASE_URL, { max: 10 });
    dbInstance = drizzle({ client, schema });
  }
  return dbInstance;
}

export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_, prop: string | symbol) {
    return (createDb() as any)[prop];
  },
});

export type Db = ReturnType<typeof drizzle>;
