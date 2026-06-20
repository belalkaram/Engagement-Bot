# TikTok Agent Dashboard

A TikTok Engagement & Messaging AI Agent dashboard — manages incoming comments and DMs, classifies user intent automatically, and generates structured JSON reply actions ready for TikTok API execution.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/tiktok-agent run dev` — run the frontend (port assigned automatically)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm run test` — run all tests across the workspace
- `pnpm --filter @workspace/api-server run test` — run API server tests only
- `pnpm --filter @workspace/api-server run test:coverage` — run tests with coverage report
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite, TanStack Query, wouter, Recharts, Tailwind CSS

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle DB schema (account, comments, messages, actions tables)
- `artifacts/api-server/src/routes/` — Express route handlers per domain
- `artifacts/api-server/src/lib/intentEngine.ts` — intent classification + reply generation logic
- `artifacts/tiktok-agent/src/` — React frontend

## Architecture decisions

- Intent classification is done server-side using keyword matching (buying, question, negative, viral, engagement) — confidence scores reflect match strength
- Reply generation picks from curated Egyptian Arabic response variants per intent
- AgentAction entities store the full JSON output (actionType, publicReply, sendDm, dmMessage, intent, confidence) — mirrors TikTok API payload format
- Account config is singleton (one row in account table, upserted on first GET)
- Stats endpoint aggregates live from DB with hourly activity for the past 24h

## Product

- **Dashboard** — Mission Control view with stats, intent breakdown chart, and recent pending comments
- **Comments** — Full inbox with intent/status filtering, generate AI reply, mark handled, simulate incoming comments
- **DMs** — Direct message inbox with reply generation and status tracking
- **Actions Log** — Immutable log of all generated agent actions with full JSON payloads
- **Settings** — Configure account name, niche, tone (friendly/sales/luxury/educational/casual), language, FAQ, and conversion goal

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/db/src/schema/`, run `pnpm run typecheck:libs` before running the API server typecheck — otherwise the API routes won't see the new exports
- After any OpenAPI spec change, run codegen before touching routes or frontend

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
