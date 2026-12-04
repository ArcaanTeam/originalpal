# originalpal

Full-stack Next.js 16 starter template: Clean Architecture on the server, Clean Components on the client, JWT auth with RBAC, Drizzle ORM + PostgreSQL, and a liquid-glass shadcn UI (Farsi / RTL by default).

## Local reviewer preview

With Node.js 24, pnpm, and Docker Compose available, start Docker and run this from the cloned repository:

```bash
pnpm live
```

The command builds the app, creates its PostgreSQL database, applies migrations, and loads sample products, reviews, and orders. Wait for it to print the links and generated admin password. Open the [storefront](http://localhost:3100/store) or sign in as `admin` on the [admin login page](http://localhost:3100/login).

For the restricted-staff demo, sign in as `preview-member` with `OriginalPalPreviewMember!`. This account is created only in the Docker reviewer preview. It cannot open catalog routes or adjust stock.

The command also prints the sample customer’s mobile number and sign-in code. On the [customer account page](http://localhost:3100/store/account/profile), request a code for that number and enter the code printed in the terminal. The account has sample orders, returns at different stages, and a wallet credit.

The reviewer preview supports checkout with demo payment. Add an in-stock item to the cart, choose a delivery address, and complete the order using the demo payment button. The preview also runs the order-expiry worker to release unpaid stock reservations automatically.

The first run needs internet access to download images and dependencies. The preview runs on this computer and keeps its database and uploads between runs. Use `pnpm live:stop` to stop it and `pnpm live` to bring it back. If port 3100 is already in use, set `ORIGINALPAL_LIVE_PORT` in `.env.live` to a free port and run `pnpm live` again.

## Storefront and admin browser checks

Run the browser suite against a seeded preview with demo checkout enabled. The purchase check creates a demo order and consumes one unit of preview stock per viewport.

```bash
pnpm install --frozen-lockfile
pnpm --dir e2e exec playwright install chromium
pnpm test:e2e
```

The suite defaults to the preview at port 3100. Set `PLAYWRIGHT_BASE_URL` for a different preview address or `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an installed Chromium-compatible browser. Set `PLAYWRIGHT_PREVIEW_OTP` to the code printed by `pnpm live` to include the signed-in order check. On a disposable preview, set `PLAYWRIGHT_PREVIEW_ADMIN_PASSWORD` to the generated admin password and `PLAYWRIGHT_RUN_STORE_MUTATIONS=1` to exercise draft publishing and stock adjustments.

## Development setup

```bash
pnpm bootstrap      # rename the project and generate .env (or copy .env.example)
pnpm install
docker compose up -d db
pnpm migrate:deploy
pnpm seed
pnpm dev
```

For the full containerized app (including migrations on startup):

```bash
docker compose up --build -d
docker compose exec app node scripts/seed.mjs
```

Compose starts an isolated PostgreSQL 18 service with a named data volume. It binds PostgreSQL to `127.0.0.1:5439` by default to avoid colliding with a host database; change `POSTGRES_PORT` in `.env` if needed. The app container connects over the Compose network using `DATABASE_URL_DOCKER`; host-side scripts use `DATABASE_URL`. Change the development `POSTGRES_PASSWORD` before use and keep the two DSNs in sync. For the simplest `.env` setup, use an alphanumeric password; Compose treats `$` as interpolation syntax, so write it as `$$` in `POSTGRES_PASSWORD`, and percent-encode reserved characters (for example, `@` as `%40` and `$` as `%24`) in both database URLs.

`pnpm run init` prompts for a new project name (plus optional display title, description, and Postgres schema) and renames the package, schema and migrations, auth cookies, JWT issuer, theme storage key, Docker tags, and UI title/README — both on a fresh clone and on an already-renamed project. Non-interactive: `pnpm run init -- --name my-app --yes` (note: use `pnpm run init` because bare `pnpm init` is pnpm's built-in command).

`pnpm bootstrap` runs the one-time starter setup that additionally writes `.env` with a generated `JWT_SECRET` (and admin password if left blank), and by default removes `scripts/bootstrap` afterwards. Non-interactive: `pnpm bootstrap --name my-app --yes` (see `pnpm bootstrap --help`).

Open [http://localhost:3000](http://localhost:3000) and sign in at `/login` with the seeded admin (`ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`).

## What's included

- **Clean Architecture** under `src/lib/` — `domain` → `application` (use cases + ports) → `infrastructure` (Drizzle repositories, composition root) and `presentation` (HTTP controllers, UI). `src/app/` is thin routing.
- **Auth** — `/api/auth/*` with HttpOnly access/refresh JWT cookies, refresh rotation, session table, route gating in `src/proxy.ts`.
- **RBAC** — `Admin` / `Member` roles, permission checks for pages and APIs.
- **Users** — HTTP API and admin UI at `/admin/users`; profile page at `/profile`.
- **Product catalog** — PostgreSQL-backed published product listing and detail pages, plus an admin API for listing and creating draft or published products. Prices are stored as whole toman amounts.
- **UI** — shadcn primitives, liquid-glass theme, light/dark mode, mobile top bar + bottom tabs, toasts, markdown editor/renderer.
- **Data** — TanStack Query with server prefetch + hydration, typed `requestJson`, API error → message mapping.
- **i18n** — dictionary-based strings (`fa-IR`, RTL).
- **Tooling** — Vitest + Testing Library, ESLint, Prettier, Drizzle Kit migrations, Docker image, agent skills in `.claude/skills/`.

## Public product API

`GET /api/store/products` returns the published catalog. Pass `page` or a catalog filter to request pages of 12 products. Supported filters are `q`, `stock=1`, `max` (toman), `sort=price-asc`, `price-desc`, or `best-selling`, `category` (slug), `deals=1`, repeatable `brand` slugs, and repeatable `spec` values in `key:value` form.

Paged results add `pagination`, `effective_price_toman` (including active product discounts), and `available`. The existing `price_toman` field remains the base price.

## After bootstrapping

1. Replace the icon in `src/app/icon.svg` and the copy in `src/lib/presentation/i18n/dictionaries/fa.ts`.
2. Adjust `docker/production/` for your registry and hosting.
3. Build features by copying the users slice — see [AGENTS.md](AGENTS.md#reference-slices).

See [AGENTS.md](AGENTS.md) for architecture and conventions.
