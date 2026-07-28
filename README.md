# LibraMind

An AI-powered intelligent library navigation platform. LibraMind makes a library understandable as a connected knowledge space rather than a flat catalogue.

## Current delivery

When a local API/database is unavailable, the frontend uses the small temporary catalog in `src/data/localCatalog.ts` so desktop search and book selection remain usable during Supabase integration. The fallback is deliberately limited to local development and is replaced automatically by successful API responses.

The first two required phases are complete:

- Architecture foundation with immutable shared domain contracts and defined layer direction.
- Desktop-first reusable UI system, including global header, recursive-looking category navigation, library explorer, book cards, selected-book inspector, restrained motion, and a verified light/dark presentation theme.

The records in `src/data/mockBooks.ts` are temporary UI fixtures only. Search, tree algorithms, graph algorithms, recommendations, persistence, authentication, and the REST API are intentionally deferred until their required phases. This keeps presentation code independent of unfinished business logic.

## Stack

- React 19 + TypeScript (strict)
- Vite
- Tailwind CSS v4 for the CSS pipeline
- Framer Motion
- React Icons
- Oxlint

## Backend foundation

The TypeScript Express API lives in [`server/`](server). It provides strict compiler settings, consistent API success/error envelopes, request-validation middleware, security middleware, `GET /api/v1/health`, and Swagger UI at `/api-docs`. The Prisma schema in [`server/prisma/schema.prisma`](server/prisma/schema.prisma) targets PostgreSQL and defines the library, user activity, tree, and graph domain models; no database operations or application features are stubbed.

### Backend setup

1. Copy [`server/.env.example`](server/.env.example) to `server/.env` and set `DATABASE_URL` to a reachable PostgreSQL database.
2. Install workspace dependencies with `npm install`.
3. Generate Prisma Client: `npm run prisma:generate`.
4. Create and apply the initial development migration: `npm run prisma:migrate -- --name init`.
5. Only after the database environment configuration and Prisma migrations have completed, load the repeatable curated catalog: `npm run prisma:seed`.
6. Start the API with `npm run server:dev`, then visit `http://localhost:4000/api/v1/health` or `http://localhost:4000/api-docs`.

The seed creates Korean-facing Computer Science and Mathematics hierarchies, 13 real catalog records, their authors and publishers, and related tree/graph records. It does not create a development user or use the frontend fixture data. It is safe to run again: seeded records are updated through stable ISBNs, category slugs, publisher names, and graph relation keys. Do not run it before configuring `DATABASE_URL` and applying migrations.

For a production deployment, apply committed migrations with `npm run prisma:deploy --workspace @libramind/server` and start the compiled server with `npm run start --workspace @libramind/server`.

### Authentication

The API provides `POST /api/v1/auth/register`, `login`, `refresh`, and `logout`, plus authenticated `GET` and `PATCH /api/v1/users/me`. Access tokens are short-lived JWTs returned in the response envelope and must be sent as `Authorization: Bearer <token>`. Refresh tokens are rotation-backed, SHA-256 hashed in PostgreSQL, and delivered only as an `HttpOnly`, `SameSite=Lax` cookie scoped to `/api/v1/auth`; they never appear in JSON responses. Cross-origin browser clients must use credentials. Set unique `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values in production.

New registrations always receive the `MEMBER` role. `LIBRARIAN` is intended for library staff, and `ADMIN` is reserved for platform administration; roles are only assigned by trusted server-side administration, never by registration or profile updates. `requireAuth` and `requireRole(...)` middleware are available for authenticated and role-restricted routes.

The committed authentication migration preserves existing users by assigning non-loginable placeholder credentials (`RESET_REQUIRED`); reset or replace those accounts before enabling password login. Apply it only after the project's initial Prisma migration exists.

## Run locally

```bash
npm install
npm run dev
```

## Quality commands

```bash
npm run lint
npm run build
npm run server:typecheck
npm run server:lint
```

## Architecture

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the layered dependency plan, module responsibilities, and compatibility principles.

## Phase verification

| Check                       | Result                                                 |
| --------------------------- | ------------------------------------------------------ |
| TypeScript production build | Pass                                                   |
| Oxlint                      | Pass, zero warnings/errors                             |
| UI system boundary          | Pass: no algorithm, storage, or API code in components |
| Current scope               | Architecture + UI only                                 |
# LibraMind

## Curated database catalog

The frontend reads books exclusively from the PostgreSQL API. Apply the Prisma
schema to Supabase first, then import the curated catalog. In Supabase SQL
Editor, open and run the entire
[`server/prisma/seed-curated-catalog.sql`](server/prisma/seed-curated-catalog.sql)
file as one query. The script uses a normal staging table so it also works when
the editor commits statements separately.

For local server access, configure `server/.env` with Supabase's PostgreSQL
connection string as `DATABASE_URL`:

```powershell
cd server
psql "$env:DATABASE_URL" -f prisma/seed-curated-catalog.sql
```

The SQL is idempotent, so it can be re-run to update the curated records. It
removes only the original technical textbook demo ISBNs and leaves books added
through the administrator page untouched. The Supabase anon public key is not
needed by this Express/Prisma server unless the frontend is later changed to
call Supabase directly.
