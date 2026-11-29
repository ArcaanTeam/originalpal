# Original Pal (اورجینال پل) — Farsi RTL e-commerce

Monorepo: **Next.js 16 storefront (`apps/web`) + Next.js 16 back office (`apps/admin`) + FastAPI API (`apps/api`, Clean Architecture)**.
The product is designed in full (164 boards: Client + Admin, Desktop + Mobile). Your job is to implement it phase by phase.

## Source of truth (read in this order)

1. `docs/00-START-HERE.md` — how to work, first prompt.
2. `docs/00-implementation-plan.md` — phases, milestones, dependencies, risks.
3. `docs/backlog/phase-N.md` — task list with acceptance criteria. Work **only** from the current phase.
4. `docs/05-screen-map.md` — design board → route → module → API. Every screen is traceable.
5. `docs/design/boards/*.dc.html` — exact markup/styles/copy of every screen. Treat as pixel spec. `docs/design/README.md` explains them.
6. `docs/01-architecture.md`, `02-domain-model.md`, `03-api-conventions.md`, `04-frontend-architecture.md`, `06-seo-technical.md`, `07-quality-and-delivery.md`, `adr/`.

If code and docs disagree: stop, tell the user, propose an ADR. Never silently diverge.

## Layout

```
apps/api      FastAPI, modular monolith, Clean Architecture (uv, Python 3.13)
apps/web      Next.js 16 storefront (pnpm, App Router, RSC by default)
apps/admin    Next.js 16 back office
packages/api-client   generated OpenAPI TypeScript client (never edit by hand)
packages/ui           shadcn/ui on Base UI + design tokens (shared)
packages/config       tsconfig / eslint / tailwind presets
infra/ docs/ tools/ .claude/
```

## Commands

```
make up            # docker compose: postgres, redis, minio, api, worker, beat, web, admin
make api-test      # ruff + mypy + import-linter + pytest
make web-test      # eslint + tsc + vitest
make e2e           # playwright
make api-client    # regenerate packages/api-client from the live OpenAPI
make migrate       # alembic upgrade head
make verify        # everything CI runs (run before every commit)
```

## Hard rules — backend (enforced by import-linter in CI)

- Layers per module: `domain` → `application` → `infrastructure` / `interfaces`. Dependencies point **inward only**.
- `domain/` imports nothing but the standard library and `shared/domain`. No SQLAlchemy, Pydantic, FastAPI, httpx, celery.
- `application/` holds use cases (one class per use case, `execute()`), ports (Protocols), DTOs. No framework imports.
- `infrastructure/` implements ports (SQLAlchemy repos, gateways, SMS, storage). `interfaces/` = FastAPI routers + Pydantic schemas + Celery task entrypoints; it only calls use cases.
- Modules talk through **application-layer public facades** or **domain events (outbox)**. Never import another module's `domain`, `infrastructure` or ORM models.
- One transaction per use case via Unit of Work. Domain events go to the transactional outbox.
- Money = integer Toman (`Money` VO). Time = UTC `timestamptz`. IDs = UUIDv7. No floats for money.
- Every endpoint: Pydantic request/response schemas, RBAC dependency (admin) or auth dependency (customer), problem-details errors, OpenAPI examples.
- Every use case has unit tests with fakes; every repository has an integration test (testcontainers Postgres).

## Hard rules — frontend

- Server Components by default. `"use client"` only on the smallest interactive leaf.
- **Mobile and Desktop are separate component trees** (`*.mobile.tsx` / `*.desktop.tsx`). They never import each other. Shared = headless hooks, models, formatters, `packages/ui` primitives. The `[device]` route segment + `resolveView()` pick the view (see `docs/04-frontend-architecture.md`).
- Feature folders (`src/features/<feature>`) expose a public `index.ts`; no deep imports across features (dependency-cruiser enforces).
- Data: server fetchers via `packages/api-client`; mutations via TanStack Query. No raw `fetch` to the API elsewhere.
- No hex colors, no px font sizes in components: use tokens (`packages/ui/src/tokens.css`). Logical CSS only (`ms-*`, `ps-*`, `start`, `end`), never `left/right`.
- All user-facing strings live in `messages/fa.json` (next-intl). Numbers/dates/prices through `formatters/` (Persian digits, Jalali, Toman). Mirror directional icons in RTL.
- Touch targets ≥ 44px, visible focus ring, WCAG 2.2 AA. Every image has `alt` and explicit size.
- Every page defines `generateMetadata` from backend SEO fields + JSON-LD where the design requires it.

## Workflow for every task

1. Read the task in `docs/backlog/phase-N.md` + the referenced boards. Enter plan mode for anything touching >3 files.
2. Contract first: design/extend the OpenAPI schema (Pydantic), commit, regenerate `api-client`.
3. Backend: domain → use case → repo → router, with tests at each step.
4. Frontend: build against generated types (use MSW handlers from OpenAPI examples until the API lands).
5. `make verify`; use `/design-check <board>` for UI work; use the `architecture-reviewer` agent for backend diffs.
6. Update the task checkbox + add notes to the phase file; add an ADR if you made a decision.
7. Small commits, Conventional Commits (`feat(catalog): …`). One task = one PR-sized change.

## Never

- Never put business logic in routers, ORM models, React components or Server Actions.
- Never change the design language (colors, radii, spacing) without updating `docs/design` and asking.
- Never store secrets in the repo; `.env` is git-ignored; use `.env.example`.
- Never skip the outbox for cross-module side effects (emails, SMS, cache revalidation, search indexing).
- Never leave TODOs without a backlog ID.

## Slash commands

`/phase-start N` · `/task <ID>` · `/new-module <name>` · `/new-usecase <module> <Name>` · `/new-endpoint <module> <METHOD path>` · `/new-screen <BoardName>` · `/design-check <BoardName>` · `/verify` · `/adr <title>`
