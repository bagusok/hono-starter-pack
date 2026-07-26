import { env } from "@/config/env";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import {
  admin as adminPlugin,
  bearer as bearerPlugin,
  jwt as jwtPlugin,
} from "better-auth/plugins";

const admin = adminPlugin({
  defaultRole: "user",
  adminRoles: ["admin"],
});

const authConfig: Parameters<typeof betterAuth>[0] = {
  baseURL: env.APP_URL,
  basePath: "/api/auth",
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: { enabled: true },
  plugins: [admin],
};

if (env.AUTH_MODE === "jwt") {
  authConfig.plugins = [
    admin,
    jwtPlugin({
      jwt: {
        issuer: env.APP_URL,
        audience: "hono-starter-pack",
        expirationTime: env.JWT_EXPIRES_IN,
        secret: env.JWT_SECRET,
      },
    }),
  ];
} else {
  authConfig.plugins = [admin, bearerPlugin()];
}

export const auth = betterAuth(authConfig) as any;
