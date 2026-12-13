# TMS Backend

NestJS API for the Transport Management System. Full specification: [docs/SPEC.md](docs/SPEC.md).

Status: sprint 1 foundation (identity and role-based access control). See "Not yet built" below.

## Prerequisites

Node 22, npm, Docker (for PostgreSQL locally).

## Local setup

```bash
cd Backend
npm install
cp .env.example .env          # then edit JWT_ACCESS_SECRET and SEED_ADMIN_PASSWORD
docker run -d --name tms-pg -e POSTGRES_USER=tms -e POSTGRES_PASSWORD=tms -e POSTGRES_DB=tms -p 5432:5432 postgres:16
npx prisma migrate deploy     # applies prisma/migrations
npm run db:seed               # permissions, roles, demo org/branches, first admin
npm run start:dev             # API on http://localhost:3001/api/v1
```

## Scripts

| Script | What it does |
|---|---|
| `npm run start:dev` | Dev server with watch |
| `npm run build` / `npm start` | Production build and run |
| `npm test` | Unit tests (no database needed) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:migrate` | Create and apply a new migration (dev) |
| `npm run db:seed` | Idempotent seed |

## Code layout

```
src/
  main.ts                    HTTP entry point (global prefix /api/v1)
  app.module.ts
  architecture.spec.ts       dependency rules below, checked by npm test
  shared/                    pure vocabulary and helpers, no imports from the rest of src (permission catalogue)
  platform/                  cross-cutting runtime: prisma, config, authorization guards and policy,
                             errors, health, request id, validation
  modules/<name>/
    index.ts                 the only file other modules may import
    <name>.module.ts         Nest wiring
    api/                     controllers and Zod request schemas
    application/             use cases and their input types
    domain/                  business rules, no framework or database
    infra/                   Prisma repositories and other adapters
prisma/                      schema.prisma, migrations, seed.ts
test/                        test setup; integration and e2e suites go here
docs/SPEC.md                 full target specification
```

Dependency rules (enforced by `src/architecture.spec.ts`):

- Prisma is imported only in `platform/` and `modules/*/infra/`.
- Modules import each other only through `modules/<name>/index.ts`.
- `api/` does not import `infra/`; `application/` does not import `api/`.
- `domain/` imports only its own `domain/` and `shared/`, and nothing from `@nestjs` or `@prisma`.
- `platform/` does not import feature modules; `shared/` imports nothing else in `src`.

Conventions chosen on purpose:

- Unit tests sit next to the file they test (`*.spec.ts`). Integration and e2e suites will live in `test/integration` and `test/e2e`.
- Application services take concrete repositories and adapters through Nest injection. There is no separate port interface for each one, because each has only one implementation. Introduce a port when a second implementation appears (for example the GSP provider and its mock).
- `index.ts` exports only what another module actually uses. Add exports when a consumer appears, not ahead of time.
- `platform/health` queries the database directly. The readiness check is about the database itself, so there is no domain layer to go through.
- `platform/authorization` holds the guards, the permission resolver and branch policy. The permission vocabulary itself lives in `shared/` so that both platform and domain code can depend on it.

### Differences from docs/SPEC.md (section 4)

The spec describes the target layout. Current deviations:

| Spec | Now | Status |
|---|---|---|
| `apps/server/` monorepo folder | `Backend/` single app | Kept. Move when a second deployable app exists. |
| `main.api.ts` and `main.worker.ts` | `main.ts` only | Planned. Split when the pg-boss worker is built. |
| `db/schema.prisma`, `db/migrations/` | `prisma/` | Kept: the Prisma CLI default. |
| pnpm | npm | Kept for now. Switch together with CI setup. |
| `shared/` holds money, dates and financial-year helpers | permission catalogue only | Helpers are added with the first module that needs them. |
| Modules: organization, masters, rates, lr, eway, ... | identity only | Planned, per "Not yet built". |

## Authorization model

- Every route must declare one of: `@RequirePermission('<resource>:<action>')`, `@Authenticated()`, or `@Public()`. Undeclared routes are denied. A unit test scans all routes and fails if one is undeclared.
- Permissions come from the catalogue in `src/shared/permissions.ts`. The `RequirePermission` decorator is typed against it, so a typo fails to compile.
- Roles are assigned per branch (`user_branch_role`). A user's permissions are the union of their roles. Head office roles see all branches.
- Routes listed in `MFA_REQUIRED_PERMISSIONS` need an MFA-verified session (token claim `mfa=true`).
- Permissions are cached for 45 seconds per process and cleared immediately when a user is updated.
- Error responses are RFC 7807 problem+json with a stable `code` (see `src/platform/errors/app-error.ts`).

## API (so far)

| Method | Path | Permission |
|---|---|---|
| GET | `/api/v1/health`, `/api/v1/health/ready` | public |
| POST | `/auth/login` | public |
| GET | `/auth/me` | any authenticated user |
| GET / POST | `/users` | `user:manage` (MFA required) |
| GET / PATCH | `/users/:id` | `user:manage` (MFA required) |
| GET | `/roles`, `/permissions` | `user:manage` (MFA required) |

## Not yet built (next steps, in order)

1. TOTP MFA enrolment and verification, so MFA-gated routes can be used.
2. Refresh-token rotation with reuse detection (httpOnly cookie).
3. Audit log writes for permission and user changes.
4. OpenAPI generation and an `/api/v1` drift check in CI.
5. Dockerfile, CI workflow, and the route permission registry as a generated document.
