# Hono Starter Pack

> Type-safe, modular monolith starter for production-ready Hono APIs with OpenAPI, Drizzle ORM, Zod validation, Better Auth, and modern developer tooling.

## Tech Stack

| Layer | Choice |
|-------|--------|
| **Runtime** | Node.js 24+ |
| **Framework** | [Hono](https://hono.dev) + `@hono/zod-openapi` |
| **Validation** | [Zod](https://zod.dev) (via `@hono/zod-openapi`) |
| **OpenAPI** | Auto-generated 3.1.0 spec + [Scalar](https://scalar.com) UI |
| **Database** | PostgreSQL (via [postgres.js](https://github.com/porsager/postgres)) |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team) + drizzle-kit migrations |
| **Auth** | [Better Auth](https://www.better-auth.com) (bearer session / JWT mode) + [jose](https://github.com/panva/jose) |
| **RBAC** | Custom `requireRole()` middleware (NestJS-style) + Better Auth admin plugin |
| **Logger** | [Pino](https://getpino.io) + pino-pretty (dev) |
| **Linter** | [Oxlint](https://oxc.rs) |
| **Testing** | [Vitest](https://vitest.dev) |
| **CI/CD** | GitHub Actions |
| **Containers** | Docker + docker-compose |
| **Git Hooks** | Lefthook (pre-commit: lint + typecheck) |

## Quick Start

```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Fill .env with your values
#    - DATABASE_URL: PostgreSQL connection string
#    - JWT_SECRET: random 16+ char string
#    - BETTER_AUTH_SECRET: another random 16+ char string
#    - AUTH_MODE: "bearer" (default, session-based) or "jwt" (stateless JWT)

# 3. Install dependencies
bun install

# 4. Generate Better Auth database schema
bun run auth:generate

# 5. Generate & run migrations
bun run db:generate
bun run db:migrate

# 6. Start dev server
bun run dev
```

Server starts at **http://localhost:3000**

- API Docs: **http://localhost:3000/scalar**
- OpenAPI Spec: **http://localhost:3000/doc**
- Better Auth endpoints: **http://localhost:3000/api/auth/**

## Project Structure

```
src/
├── app/
│   ├── index.ts          # OpenAPIHono instance, global middlewares, Better Auth mount
│   └── openapi.ts        # OpenAPI doc generation + Scalar UI setup
├── config/
│   ├── env.ts            # Environment validation via Zod (lazy proxy, test-safe)
│   └── constants.ts      # App-wide constants (API prefix, pagination defaults)
├── db/
│   ├── index.ts          # Drizzle client (lazy init, postgres.js driver)
│   └── schema/
│       ├── index.ts      # Barrel re-export
│       └── auth.ts       # Better Auth tables: user, session, account, verification
├── lib/
│   ├── api-response.ts   # ApiResponse class (success, paginated, error)
│   ├── auth.ts           # Better Auth instance + RBAC config
│   ├── error-code.ts     # Business error code enum
│   ├── http-exception.ts # HttpException class + ZodError formatter
│   ├── jwt.ts            # jose-based JWT sign/verify (used in jwt mode)
│   └── logger.ts         # Pino instance (pretty in dev, JSON in prod)
├── modules/
│   ├── auth/             # Auth module: me endpoint (register/login via Better Auth)
│   │   ├── auth.routes.ts
│   │   ├── auth.handlers.ts
│   │   ├── auth.service.ts
│   │   ├── auth.schema.ts
│   │   ├── auth.middleware.ts   # authGuard + requireRole
│   │   └── index.ts
│   ├── users/            # Users CRUD module with ownership checks
│   │   ├── users.routes.ts
│   │   ├── users.handlers.ts
│   │   ├── users.service.ts
│   │   ├── users.schema.ts
│   │   └── index.ts
│   └── health/           # Health check module
│       ├── health.routes.ts
│       ├── health.handlers.ts
│       └── index.ts
├── schemas/
│   └── common.ts         # Reusable OpenAPI response schemas
├── types/
│   ├── env.d.ts          # ProcessEnv type declarations
│   └── hono.d.ts         # Hono Variables (requestId, logger, user)
├── server.ts             # @hono/node-server entry + graceful shutdown
```

## Architecture

### Modular Monolith Pattern

Each **module** is self-contained with its own:
- `*.routes.ts` — Route definitions via `createRoute()` with Zod schemas + OpenAPI metadata, tag consts
- `*.handlers.ts` — Request handlers typed with `Handler<typeof route>`, uses `ApiResponse` class
- `*.service.ts` — Business logic + database operations
- `*.schema.ts` — Zod schemas shared across routes and handlers
- `index.ts` — Mounts routes onto an `OpenAPIHono` sub-app, exported as default

Modules are mounted in `src/app/index.ts` under `/api/v1`.

### Authentication

Better Auth handles authentication at `/api/auth/*`:

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/sign-up/email` | Register with email & password |
| `POST /api/auth/sign-in/email` | Login with email & password |
| `POST /api/auth/sign-out` | Sign out (clears session) |
| `GET /api/auth/get-session` | Get current session |
| `GET /api/auth/token` | Get JWT token (jwt mode only) |
| `GET /api/auth/jwks` | JWKS endpoint for token verification |
| `POST /api/auth/admin/*` | Admin endpoints (list-users, set-role, ban-user, etc.) |

**Auth mode** is controlled by `AUTH_MODE` env var:

- **`bearer`** (default) — Session-based. Better Auth issues session tokens via cookies/headers. Middleware uses `auth.api.getSession()` which checks the database (revocation-aware).
- **`jwt`** — Stateless JWT. Client obtains a JWT via `GET /api/auth/token`. Middleware verifies the JWT signature with `jose` and cross-checks session existence in the database.

### RBAC (Role-Based Access Control)

Roles (`admin` | `user`) are managed by Better Auth's admin plugin. Use the `requireRole()` middleware:

```ts
import { authGuard, requireRole } from '@/modules/auth/auth.middleware';

// Admin-only endpoint
app.openapi(listUsersRoute, authGuard, requireRole('admin'), listUsersHandler);

// Authenticated users only
app.openapi(getUserRoute, authGuard, getUserHandler);
```

**Current role permissions:**

| Action | admin | user |
|--------|-------|------|
| List users | ✅ | ❌ |
| Get user by ID | ✅ (any) | ✅ (own profile only) |
| Update user | ✅ (any) | ✅ (own profile only) |
| Delete user | ✅ (any) | ✅ (own account only) |

Ownership checks are enforced in handlers by comparing `c.var.user.id` with the requested `params.id`.

### Context

Authenticated user data is available as a nested object:

```ts
// Set by authGuard middleware
c.var.user = { id: string, email: string, role: string };

// Usage in handlers
const user = c.var.user;
if (!user) throw new UnauthorizedException();
// user.id, user.email, user.role
```

### Middleware

- **Global**: `compress()`, `secureHeaders()`, `cors()`, request logger (Pino)
- **Route**: `authGuard` (mode-dependent: bearer API session or jose JWT verify + DB check) + `requireRole()`
- **Validation**: `@hono/zod-openapi` `defaultHook` formats Zod errors → 422 responses
- **Error handling**: `app.onError` catches `HttpException` → formatted error response
- **Not found**: `app.notFound` returns standardized 404 response

### Response Format

All API responses use the `ApiResponse` class from `src/lib/api-response.ts`:

```ts
// In handlers
return ApiResponse.success(c, data);           // { success: true, data }
return ApiResponse.success(c, data, 201);      // Custom status
return ApiResponse.paginated(c, items, meta);  // { success: true, data, meta }
return ApiResponse.error(c, 404, code, msg);   // { success: false, error: {...} }
```

```jsonc
// Success
{ "success": true, "data": { ... } }

// Paginated
{ "success": true, "data": [...], "meta": { "total": 50, "page": 1, "limit": 20, "totalPages": 3 } }

// Error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start dev server with hot reload |
| `bun run build` | Compile TypeScript to `dist/` |
| `bun run start` | Run compiled production server |
| `bun run lint` | Run oxlint |
| `bun run lint:fix` | Run oxlint with auto-fix |
| `bun run typecheck` | TypeScript type checking (`tsc --noEmit`) |
| `bun test` | Run all tests |
| `bun run test:watch` | Run tests in watch mode |
| `bun run test:coverage` | Run tests with coverage report |
| `bun run auth:generate` | Generate Better Auth schema from config |
| `bun run auth:migrate` | Apply Better Auth schema directly to DB |
| `bun run db:generate` | Generate Drizzle migrations |
| `bun run db:migrate` | Apply pending migrations |
| `bun run db:push` | Push schema directly (dev only) |
| `bun run db:studio` | Open Drizzle Studio (GUI) |

## Creating a New Module

```bash
mkdir -p src/modules/your-feature
```

Create these files following existing patterns:

### `your-feature.routes.ts`
```ts
import { createRoute, z } from '@hono/zod-openapi';
import { authGuard, requireRole } from '@/modules/auth/auth.middleware';

const TAG = 'YourFeature' as const;

export const listRoute = createRoute({
  method: 'get',
  path: '/your-feature',
  tags: [TAG],
  summary: 'List items',
  security: [{ bearerAuth: [] }],
  middleware: [authGuard, requireRole('admin')],
  responses: {
    200: {
      description: 'List of items',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.array(/* your schema */),
          }),
        },
      },
    },
  },
});
```

### `your-feature.handlers.ts`
```ts
import { ApiResponse } from '@/lib/api-response';
import type { Handler } from '@/types/hono';
import type { listRoute } from './your-feature.routes';

export const listHandler: Handler<typeof listRoute> = async (c: any) => {
  const data = await yourService.list();
  return ApiResponse.success(c, data);
};
```

### `index.ts`
```ts
import { OpenAPIHono } from '@hono/zod-openapi';
import { listRoute } from './your-feature.routes';
import { listHandler } from './your-feature.handlers';

const app = new OpenAPIHono();
app.openapi(listRoute, listHandler);
export default app;
```

Then mount in `src/app/index.ts`:
```ts
import yourApp from '@/modules/your-feature';
app.route(API_PREFIX, yourApp);
```

For database tables, add a new file in `src/db/schema/` and re-export from the barrel:
```ts
// src/db/schema/product.ts
import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
export const product = pgTable('product', { ... });

// src/db/schema/index.ts
export * from './auth';
export * from './product';
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `PORT` | No | `3000` | Server port |
| `LOG_LEVEL` | No | `debug` | Pino log level |
| `AUTH_MODE` | No | `bearer` | `bearer` (session-based) or `jwt` (stateless JWT) |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string |
| `JWT_SECRET` | **Yes** | — | JWT signing secret (min 16 chars) |
| `JWT_EXPIRES_IN` | No | `15m` | Token expiry duration (used in jwt mode) |
| `BETTER_AUTH_SECRET` | **Yes** | — | Better Auth session signing secret (min 16 chars) |
| `APP_URL` | No | `http://localhost:3000` | Application base URL |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Comma-separated allowed origins |
| `RATE_LIMIT_MAX` | No | `100` | Max requests per window |
| `RATE_LIMIT_WINDOW_MS` | No | `60000` | Rate limit window in ms |

## Docker

```bash
# Start app + PostgreSQL
docker compose -f docker/docker-compose.yml up -d

# Build production image only
docker build -f docker/Dockerfile -t hono-starter-pack .
```

## Testing

```bash
bun test                    # Run all tests
bun run test:watch         # Watch mode
bun run test:coverage      # With coverage
```

Test files go in `tests/` mirroring `src/` structure:

```
tests/
├── setup.ts               # Global test setup (env overrides)
├── unit/                  # Unit tests
│   └── lib/
│       └── response.test.ts
└── integration/           # Integration tests
    └── auth.test.ts
```

## Linting & Formatting

Oxlint is pre-configured in `oxlint.config.ts`:

```bash
bun run lint         # Check for issues
bun run lint:fix     # Auto-fix
```

Rules are applied from `correctness` and `perf` categories plus selected `typescript` rules.

## Git Hooks

[Lefthook](https://github.com/evilmartians/lefthook) is configured in `lefthook.yml`:

- **pre-commit**: Runs `oxlint --fix` on staged `.ts` files + full `tsc --noEmit`
- **pre-push**: Runs all tests + lint + typecheck

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`) runs on push/PR to `main`/`develop`:

1. Install dependencies (Bun)
2. Lint (oxlint)
3. Type check (tsc)
4. Run tests (vitest)
5. Build Docker image (main only)

## API Endpoints

### Better Auth (Auto-managed)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/sign-up/email` | No | Register new user |
| POST | `/api/auth/sign-in/email` | No | Login (returns session cookie + token header) |
| POST | `/api/auth/sign-out` | Session | Sign out current session |
| GET | `/api/auth/get-session` | Session | Get current session data |
| GET | `/api/auth/token` | Session | Get JWT token (jwt mode only) |
| GET | `/api/auth/jwks` | No | JWKS public keys (jwt mode only) |
| POST | `/api/auth/admin/*` | Admin | User management, role changes, bans |

### Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/health` | No | Server health (uptime, version) |
| GET | `/api/v1/health/ready` | No | Readiness check (DB ping) |

### Auth (Custom OpenAPI)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/auth/me` | Bearer/JWT | Get current user profile |

### Users
| Method | Path | Auth | RBAC | Description |
|--------|------|------|------|-------------|
| GET | `/api/v1/users` | Required | Admin only | List users (paginated) |
| GET | `/api/v1/users/{id}` | Required | Owner or admin | Get user by ID |
| PATCH | `/api/v1/users/{id}` | Required | Owner or admin | Update user (name, image) |
| DELETE | `/api/v1/users/{id}` | Required | Owner or admin | Delete user |

## Upgrading Dependencies

```bash
bun update           # Update all dependencies
bun upgrade --latest # Update to latest versions
```

Review breaking changes for Better Auth, `@hono/zod-openapi`, Drizzle ORM, and other major packages.

## License

MIT
