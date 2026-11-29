# Domain model

Notation: **Aggregate** (root) → entities/VOs. Table names in `code`. All aggregates have `id`, `created_at`, `updated_at`, `version`.

## identity

- **User** (`users`): mobile (unique, normalized `09xxxxxxxxx`), email?, status; kind = `customer|admin`.
- **AdminProfile**, **Role** (`roles`), **Permission** (`permissions` strings), `role_permissions`, `user_roles`.
- **OtpChallenge** (`otp_challenges`): mobile, code_hash, expires_at, attempts, channel.
- **Session** (`sessions`): refresh token hash, device info, rotated_at, revoked_at.
- **AuditLog** (`audit_logs`): actor, action, entity, diff, ip.

## customers

**Customer** (profile: name, national_id?, birth_date, gender, newsletter), **Address** (province, city, line, plaque, unit, postal_code, lat/lng, recipient, mobile, is_default), **WishlistItem**, **Notification** (inbox), **CompareList** (session-bound).

## catalog

- **Category** (tree via `parent_id` + materialized `path`), seo, image, filter attributes, show_in_menu.
- **Brand**, **Attribute** (type: select|number|text; options; use_in_filter), **AttributeOption**.
- **Product** (aggregate): title, slug, short_description, description (rich), status `draft|published|archived`, brand, categories (M:N), attribute values, media (ordered, alt), related products (M:N, ordered), seo, schema override, warranty, rating cache.
  - **Variant**: sku, barcode, option values (e.g. color × storage), price (Toman), compare_at_price, stock via inventory.
  - **Specification** rows (name/value groups).
  - **ProductDiscount** (embedded value: mode `fixed|percent`, value, starts_at, ends_at, coupon_ref?).

## inventory

**StockItem** (variant_id, warehouse, on_hand, reserved, low_threshold), **StockMovement** (ledger: in, out, adjust, reserve, release), **Reservation** (order/cart ref, qty, expires_at).

## pricing

**Coupon** (code?, apply_mode `code|automatic`, type `percent|fixed|free_shipping`, value, max_discount, min_order, limits (total, per user), starts/ends, scope (categories/products), status), **CouponRedemption**, **Campaign** (deal with timer; item list).
Pure domain service `PriceCalculator` (list → product discount → campaign → coupon → shipping) returns a `Quote` with line breakdown.

## cart

**Cart** (customer or guest token; items variant+qty; applied coupon; expires), merge on login.

## orders

- **Order**: number (human-readable, sequential), customer, address snapshot, items snapshot (title, variant, price, discount), totals (`items_total, discount_total, shipping_total, payable`), shipping method snapshot, status, status history, notes (internal), invoice.
- Status machine: `pending_payment → paid → processing → shipped → delivered`; `pending_payment|paid|processing → cancelled`; delivered → `return_requested` handled by Return aggregate.
- **ReturnRequest**: order item, reason, description, media (images ≤5 MB / video ≤50 MB), status `requested → approved|rejected → received → refunded`, refund method (wallet|gateway), amount, admin notes.

## payments

- **Payment** (order, gateway, amount (Toman) / gateway amount (Rial), status `initiated|pending|succeeded|failed|refunded`, authority/ref, tracking_code, raw callback log).
- **Wallet** (customer) + **WalletEntry** (append-only ledger: credit/debit, reason, ref, balance_after). Refunds credit wallet or call gateway refund.

## shipping

**ShippingMethod** (name, eta, price rule, free threshold, active), **ShippingZone** (provinces/cities, multiplier), **Shipment** (order, method, tracking_code, status).

## reviews

**Review** (product, customer, rating, title, body, pros/cons, media, anonymous, status `pending|approved|rejected`, admin reply), **Question/Answer**.

## support

**Ticket** (customer, subject, priority, status `open|in_progress|closed`, assignee, order ref), **TicketMessage** (author, body, attachments: image ≤5 MB, video ≤50 MB, PDF ≤10 MB).

## media

**MediaAsset**: kind `image|video`, original_key, mime, size, width, height, **alt**, duration (video), variants JSON (webp/avif × widths), status `processing|ready|failed`, uploaded_by, usage count. Limits enforced in domain: image ≤ 5 MB, video ≤ 50 MB.

## content

- **Post** (title(H1), slug, excerpt, content_json/html, toc, author, status `draft|scheduled|published`, publish_at, categories, tags, featured image + alt, related products (ordered), seo), **PostCategory** (tree), **Tag**.
- **Page** (static: terms, about…; template, show_in_footer, same content/seo fields).
- **Menu** (named, tree of **MenuItem** with link type: category|page|post|url), **HomeSection** (type: `banner_slider|categories|product_rail(manual|rule)|deals|magazine|single_banner|brands|custom_html|newsletter`, config JSON, order, enabled).
- **Banner** (title, button text, link, position, media type image|video, desktop/mobile image, video + poster, alt, **style**: bg color, text color, button color, button text color, overlay %, content position 3×3, text align, button placement, title size, button shape, show button; schedule; status; clicks).
- **NewsletterSubscriber**, **ContactMessage**.

## seo

- **SeoMeta** (entity_type, entity_id, title, description, canonical, robots_index, robots_follow, og_title, og_description, og_image_id, schema_type, schema_override JSON, focus_keyword). One row per entity; template fallback.
- **Redirect** (from_path unique, to_path, status 301|302, hits, enabled, source `manual|auto_slug_change|import`), **NotFoundLog** (path, hits, last_seen).
- **SitemapState**, **RobotsConfig** (text + versions), **SchemaTemplate** (per type, enabled), **LinkCheckRun/LinkIssue**, **InternalLinkRule** (keyword → target, max per page), **CodeSnippet** (position head|body_start|body_end, scope, enabled), **Integration** (GSC verification, GA4 id, ecommerce events).

## notifications

**MessageTemplate** (event, channel sms|email, enabled, subject, body with variables), **OutboundMessage** (status, provider ref).

## settings / reporting

**Setting** (key/value JSON; store info, payment method toggles, shipping defaults), **DailySalesRollup**, **ProductSalesRollup**.

## Enumerations (single source in `shared/domain/enums.py`)

Order/Payment/Return/Ticket/Review/Post/Banner statuses, Discount mode, Coupon type/apply mode, Media kind, Robots directives, Schema types.
