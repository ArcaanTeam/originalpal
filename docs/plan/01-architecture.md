# Architecture

## 1. System context

```
Browser ── CDN/edge ──┬─ apps/web   (Next.js 16 storefront, SSR/ISR)  ─┐
                      ├─ apps/admin (Next.js 16 back office)           ├─► /api/* rewrite ─► FastAPI (apps/api)
                      └─ media CDN  (S3-compatible bucket)             ┘                        │
                                                                         PostgreSQL · Redis · Celery workers/beat
                                                                         Payment gateway · SMS · Email · Search (Postgres FTS)
```

- Browsers call **same-origin `/api/*`** (Next `rewrites` → FastAPI) so cookies are first-party and CORS is unnecessary.
- Server Components call FastAPI directly over the internal network with the user's cookie forwarded.

## 2. Backend: modular monolith, Clean Architecture

```
apps/api/src/app/
├─ main.py                      # app factory
├─ config.py                    # pydantic-settings
├─ container.py                 # composition root (manual DI)
├─ shared/
│  ├─ domain/                   # Entity, AggregateRoot, ValueObject, DomainEvent, errors, Money, Slug, Email/Mobile VOs
│  ├─ application/              # UnitOfWork, Clock, IdGenerator, EventBus ports, Pagination, Result
│  ├─ infrastructure/           # SQLAlchemy base, UoW impl, outbox, redis, storage (S3), http client, logging
│  └─ text/persian.py           # normalization (ی ک ZWNJ digits), slugify (Persian-aware), search tokens
├─ modules/<module>/
│  ├─ domain/                   # entities, value objects, domain services, events, repository ports (Protocols)
│  ├─ application/              # use_cases/, queries/, dto.py, ports.py, facade.py (public API of the module)
│  ├─ infrastructure/           # orm models, repositories, mappers, adapters (gateway, sms, ...)
│  └─ interfaces/               # http/{store.py,admin.py,schemas.py}, tasks.py (Celery), cli.py
└─ interfaces/http/             # routers.py, deps.py (auth, rbac), errors.py (problem+json), middleware.py
```

### Dependency rules (import-linter contracts)

1. `domain` ← `application` ← (`infrastructure`, `interfaces`) — inward only.
2. `domain` may import only stdlib + `shared.domain`.
3. `application` may import `domain` + `shared.application`.
4. Modules are independent: `modules.a.*` cannot import `modules.b.*` except `modules.b.application.facade` and `modules.b.domain.events`.
5. `interfaces` call use cases only; no ORM or repositories in routers.

### CQRS-lite

- **Commands** go through aggregates (rules, invariants, events).
- **Queries** may use read models/SQL directly (`application/queries/*` with a `…ReadRepository` port) for listing, search, dashboards. Return DTOs, never entities.

### Use case template

```python
# application/use_cases/place_order.py
@dataclass(frozen=True)
class PlaceOrderCommand: ...            # plain DTO, no pydantic here

class PlaceOrder:
    def __init__(self, uow: UnitOfWork, carts: CartReadPort, pricing: PricingFacade, payments: PaymentsFacade, clock: Clock): ...
    async def execute(self, cmd: PlaceOrderCommand) -> PlaceOrderResult:
        async with self._uow as uow:
            order = Order.place(...)                 # invariants + OrderPlaced event inside the aggregate
            await uow.orders.add(order)
            await uow.commit()                       # also writes outbox rows in the same transaction
        return PlaceOrderResult(order_id=order.id)
```

Tests: unit test with in-memory fakes (`tests/unit/<module>/fakes.py`); integration test for repositories.

### Transactions, events, outbox

- `UnitOfWork` wraps one SQLAlchemy `AsyncSession`; `commit()` flushes aggregate events into `outbox_events` (same transaction).
- `outbox_relay` (Celery beat, every few seconds + `LISTEN/NOTIFY` optimisation) delivers events at-least-once to handlers (Celery tasks). Handlers are idempotent via `processed_events(event_id, handler)`.
- Consumers: notifications (SMS/email), search indexing, **Next.js revalidation webhook**, sitemap refresh, redirect creation on slug change, audit log projection, reporting rollups.

### Cross-module collaboration (examples)

- `orders.PlaceOrder` → `pricing.facade.quote(cart)` (sync) → `inventory.facade.reserve(items)` (sync, same DB tx via shared UoW session) → `payments.facade.initiate(order)` (after commit via event `OrderPlaced`).
- `catalog` emits `ProductPublished/Updated` → `search`, `seo` (sitemap, redirects on slug change), `web revalidation`.
- `payments` emits `PaymentSucceeded` → `orders` marks paid → `inventory` converts reservation to deduction → `notifications` sends templates.

## 3. Persistence

- PostgreSQL 17+, SQLAlchemy 2 async, Alembic (autogenerate + review; `alembic check` in CI).
- Conventions: snake_case, `id uuid (v7)`, `created_at/updated_at timestamptz`, soft delete (`deleted_at`) for catalog/content, optimistic locking (`version`) on aggregates edited in admin, FK + indexes explicit.
- Money `BIGINT` Toman; status columns are PG enums or constrained text mapped to domain enums.
- Search: `tsvector` (simple config) over normalized Persian text + `pg_trgm` for typos/prefix; behind `SearchPort`.
- Rich text stored as TipTap JSON + sanitized HTML + extracted headings (for TOC).

## 4. Background jobs (Celery + Redis)

| Queue              | Jobs                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`          | outbox relay, notifications, revalidation                                                                                                   |
| `media`            | image variants (WebP/AVIF), video poster, EXIF strip                                                                                        |
| `seo`              | sitemap build, link checker, schema validation                                                                                              |
| `scheduled` (beat) | publish scheduled posts/banners/campaigns, expire coupons, release stock reservations, reconcile pending payments, abandoned-cart reminders |

## 5. Security

- Customer auth: OTP (SMS) → short-lived access JWT + rotating refresh token, `HttpOnly; Secure; SameSite=Lax` cookies, CSRF double-submit token on unsafe methods.
- Admin auth: separate cookie/audience; password + (later) TOTP; RBAC permissions `module.resource.action`.
- Rate limiting (Redis): OTP per mobile & IP, login attempts, uploads, search suggest.
- Upload validation: size (image ≤5 MB, video ≤50 MB), magic-byte MIME check, allow-list, EXIF strip, random keys, private originals/public variants.
- HTML from editors sanitized server-side (nh3) with an allow-list; custom Head/Body code editable only by `seo.code.write`, emitted with CSP nonce.
- Payment: server-to-server verify, amount check, idempotency, callbacks signed/secret-path, reconcile job.
- PII: mask in logs; audit log for admin mutations.

## 6. Observability

structlog (JSON) + request id → OpenTelemetry traces (API, workers) → collector; Sentry for both Next apps and API; `/health/live`, `/health/ready`; Prometheus metrics; Web Vitals reported to `/api/v1/store/rum` + GA4.

## 7. Frontend overview

See `04-frontend-architecture.md`. Two Next.js apps share `packages/ui`, `packages/api-client`, `packages/config`.

## 8. Architecture decision records

Index and status: `adr/README.md`. Key decisions: modular monolith; contract-first REST; outbox; device-segregated views via `[device]`; separate admin app; money in Toman; TipTap; Postgres FTS first; Celery; same-origin proxy.
