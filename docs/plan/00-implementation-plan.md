# Implementation plan — Original Pal

Complements the Design Doc (the 164-board design canvas, its Overview page and the _SEO technical spec_ board).
Stack: **Next.js 16 (storefront + admin) + FastAPI (Clean Architecture, modular monolith)**, PostgreSQL, Redis, S3-compatible storage.

## 1. Scope

- **Client (storefront):** home, categories, deals, category page, search (+suggestions, filters, no-results), compare, product page + reviews, cart, checkout (shipping, payment), payment result, login/OTP, account (profile, orders, tracking, returns, wishlist, addresses, wallet, reviews, messages), magazine/article, contact, FAQ, static pages, 404/500.
- **Admin:** dashboard, reports, orders (+detail, returns, transactions, shipping), catalog (products, categories, brands, attributes, inventory), customers (+detail, reviews & Q&A, support tickets), marketing (coupons, banners), content (posts, taxonomy, static pages, menus & home sections, media library), SEO suite (overview, settings, bulk editing, redirects & 404, sitemap & robots, schema, broken links, internal links, integrations & custom code), settings (store, users, roles & permissions, message templates).
- Every screen exists in **Desktop and Mobile** (see `05-screen-map.md`).
- Out of scope for v1 (listed in §11 as candidates): multi-vendor marketplace, native apps, carrier API integrations beyond tracking codes, multi-currency/multi-language, manual order creation.

## 2. Guiding principles

1. **Contract first.** Pydantic schemas → OpenAPI → generated TS client; FE can start from mocks.
2. **Vertical slices.** Each task delivers a usable slice (API + admin + storefront) behind tests, not layers in isolation.
3. **Clean Architecture, enforced by tooling** (import-linter, dependency-cruiser), not by convention.
4. **SEO and performance are features, not a phase-9 afterthought:** SEO fields exist on every content entity from the first migration.
5. **Mobile-first, two real view trees** (mobile/desktop segregated).
6. **Everything idempotent and observable:** outbox events, payment callbacks, uploads, jobs.

## 3. Architecture at a glance

See `01-architecture.md`. Modular monolith, 17 modules: `identity, customers, catalog, inventory, media, pricing (discounts/coupons/campaigns), cart, orders, payments (+wallet), shipping, reviews, support, content (posts/pages/menus/home/banners), seo, notifications, reporting, settings`.
Cross-cutting: transactional outbox → Celery workers (notifications, search indexing, cache revalidation, sitemap, image variants, link checker, scheduled publishing).

## 4. Delivery phases (dependency order)

| #   | Phase                                | Outcome                                                                              | Est. (ideal weeks, 2 engineers + Claude Code) |
| --- | ------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------- |
| 0   | Foundation                           | Repos, tooling, CI, skeletons, design system package, contract pipeline              | 1                                             |
| 1   | Identity & access                    | OTP login, sessions, RBAC, admin login/shell                                         | 1.5                                           |
| 2   | Catalog & media                      | Products/categories/brands/attributes/inventory, media pipeline, listing/search, PDP | 3                                             |
| 3   | Cart & promotions                    | Cart, discounts, coupons, deals, wishlist, compare                                   | 2                                             |
| 4   | Checkout, orders, payments, shipping | Paying orders end-to-end; admin orders/transactions/shipping                         | 3                                             |
| 5   | Account & after-sales                | Account area, returns, reviews, tickets, customers admin                             | 3                                             |
| 6   | Content & CMS                        | Posts, pages, menus/home sections, banners, TipTap editor, media library UI          | 3                                             |
| 7   | SEO suite                            | Redirects, sitemap, robots, schema, bulk edit, link checker, integrations            | 2.5                                           |
| 8   | Notifications, reports, settings     | Templates, dashboard, reports, roles & permissions                                   | 2.5                                           |
| 9   | Hardening & launch                   | Performance, a11y, security, load test, import, runbooks                             | 2                                             |

Sequential total ≈ 23.5 weeks; with FE/BE parallel tracks and overlapping phases ≈ **16–20 weeks**. Estimates carry ±40% uncertainty until Phase 0–1 velocity is measured; re-baseline after Phase 2.

### Dependency graph (critical path in bold)

**P0 → P1 → P2 → P3 → P4** → P5 · P6 can start after P2 (needs media + catalog) · P7 after P6 (needs content entities) but SEO _fields_ ship in P2/P6 · P8 after P4/P5 · P9 last.

### Milestones

- **M1 (end P2): "Browse"** — catalog browsable, searchable, PDP, admin can manage products. Demo-able to reviewers.
- **M2 (end P4): "Buy"** — a customer can pay for an order with the sandbox gateway; admin processes it. **First internal release.**
- **M3 (end P6): "Content-complete"** — home, magazine, pages, banners fully editable by non-developers.
- **M4 (end P7): "SEO-ready"** — all reviewer SEO requirements met without developer intervention.
- **M5 (end P9): "Launch candidate".**

## 5. Parallel tracks (how two people + Claude Code work)

- **Track A – Backend:** modules, migrations, workers.
- **Track B – Storefront (`apps/web`)** and **Track C – Admin (`apps/admin`)**, each consuming generated types; MSW mocks until Track A ships.
- Rule: a task's OpenAPI contract is merged **before** FE/BE implementation tasks start (tasks named `…-API`). Contract changes after that need a note in the PR.

## 6. Cross-cutting workstreams (start in P0, finish in P9)

| Workstream       | Content                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Design system    | `packages/ui` ports Foundations + Components boards; Storybook-like playground; visual regression against board renders |
| SEO              | Fields everywhere (P2/P6), tooling (P7), parity mobile/desktop, schema, sitemaps                                        |
| i18n/RTL/Persian | `fa-IR` messages, Jalali dates, Persian digits, Toman, text normalization, search normalization                         |
| Security         | OTP abuse, RBAC, uploads, rich text sanitization, payment verification                                                  |
| Observability    | structlog, OpenTelemetry, Sentry, health/readiness, metrics, audit log                                                  |
| Performance      | Budgets per route, image pipeline, cache tags, ISR                                                                      |
| Quality          | Test pyramid, CI gates, contract tests, e2e flows                                                                       |

## 7. Definition of Done (per task)

- Acceptance criteria met; both Desktop and Mobile views done for UI tasks.
- Tests: domain/use-case unit tests, repository integration tests, contract test for endpoints, component tests, one Playwright happy path per major flow.
- `make verify` green; import-linter + dependency-cruiser clean.
- Design check passed (`/design-check`), a11y (axe) clean, no new Lighthouse budget regressions.
- Docs updated: backlog notes, ADR if needed, OpenAPI examples.
- No TODO without a backlog ID.

## 8. Environments & release

`local` (compose) → `staging` (auto-deploy `main`) → `production` (tagged release, manual approval). DB migrations are forward-only and backwards-compatible for one release (expand/contract). Feature flags via `settings` table for risky features (e.g. installment payments).

## 9. Risks & mitigations

| Risk                                                        | Impact       | Mitigation                                                                                                                               |
| ----------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Payment gateway integration surprises (callbacks, timeouts) | M2 slips     | Port + fake adapter first; sandbox early in P4; reconciliation job; idempotency keys                                                     |
| Mobile/desktop dual view trees double UI work               | Velocity     | Shared headless logic; thin views; generate scaffolds with `/new-screen`; prioritize mobile-first then desktop                           |
| Rich-text editor scope creep                                | P6 slips     | TipTap with a fixed extension set (list in `04-frontend-architecture.md`); no custom node views beyond product embed, internal link, TOC |
| Search quality for Persian                                  | UX           | Normalization pipeline + trigram; `SearchPort` allows Meilisearch/OpenSearch later                                                       |
| ISR cache staleness (price/stock)                           | Wrong prices | Price/stock hydrated from uncached availability endpoint; tag revalidation via outbox                                                    |
| Image/video processing cost                                 | Infra        | Async jobs, size limits (5 MB/50 MB), variants on demand, CDN                                                                            |
| SEO parity between device variants                          | Ranking      | Single data fetch, shared metadata/JSON-LD builders, parity test in CI                                                                   |
| Scope growth from reviewer feedback                         | Dates        | Change log in `docs/backlog/`; every addition gets an ID and phase                                                                       |
| Hosting/data-residency constraints                          | Rework       | Containers only, S3-compatible storage, no cloud-proprietary services                                                                    |

## 10. Team workflow with Claude Code

See `00-START-HERE.md`. Phase start → plan review by a human → task-by-task with `/task` → reviewer agents → phase exit review. Human gates: phase plan approval, ADRs, payment/security tasks, production deploys.

## 11. Decisions needed from the product owner

1. Payment gateway(s) for launch (Zarinpal assumed first) and whether installments/wallet top-up are in v1.
2. SMS provider (Kavenegar/Ghasedak assumed) and sender number; email provider.
3. Hosting region/provider and CDN; object storage provider.
4. Product count and traffic expectations (sizing, search engine choice).
5. Video: store/play MP4/WebM only (assumed) or transcode (HLS)?
6. Legal copy for terms/privacy/returns; real contact data and social accounts.
7. Taxes/VAT display and invoice format (فاکتور رسمی).
8. Carrier integrations (Post/Tipax) beyond tracking codes.
9. Data migration source (existing Instagram catalog? spreadsheets?).
10. Google Search Console / GA4 / GTM accounts and consent requirements.
11. Image/video limits (design assumes images ≤5 MB, video ≤50 MB) and recommended dimensions per slot.
