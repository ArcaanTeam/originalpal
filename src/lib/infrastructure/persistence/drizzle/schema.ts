import type { StorefrontFooter } from "@/lib/domain/content/storefrontFooter";
import { reviewNoteMaxLength } from "@/lib/domain/review/reviewNote";
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { ticketStatuses, ticketPriorities } from "@/lib/domain/support/ticket";
import { ORDER_STATUSES, type ShippingAddressSnapshot, type ShippingQuoteSnapshot } from "@/lib/domain/order/order";

/**
 * Application database schema. Every table lives in the `app` Postgres
 * schema; rename it here (and in drizzle.config.ts) for your project.
 */
export const appSchema = pgSchema("originalpal");

export const userRole = appSchema.enum("UserRole", ["Admin", "Member"]);
export const productStatus = appSchema.enum("ProductStatus", [
  "Draft",
  "Published",
  "Archived",
]);

function timestamptz(name: string) {
  return timestamp(name, { withTimezone: true, precision: 6, mode: "date" });
}

function createdAt(name = "created_at") {
  return timestamptz(name)
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`);
}

export const users = appSchema.table(
  "users",
  {
    id: uuid("id").primaryKey(),
    username: varchar("username", { length: 64 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull().default("Member"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_username_key").on(t.username)],
);

export const authSessions = appSchema.table(
  "auth_sessions",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id").notNull(),
    refreshTokenHash: text("refresh_token_hash").notNull(),
    expiresAt: timestamptz("expires_at").notNull(),
    revokedAt: timestamptz("revoked_at"),
    createdAt: createdAt(),
  },
  (t) => [
    index("auth_sessions_refresh_token_hash_idx").on(t.refreshTokenHash),
    foreignKey({
      name: "auth_sessions_user_id_fkey",
      columns: [t.userId],
      foreignColumns: [users.id],
    })
      .onDelete("cascade")
      .onUpdate("cascade"),
  ],
);

export const files = appSchema.table(
  "files",
  {
    id: uuid("id").primaryKey(),
    uploaderId: uuid("uploader_id").notNull(),
    originalName: varchar("original_name", { length: 255 }).notNull(),
    storageKey: text("storage_key").notNull(),
    mimeType: varchar("mime_type", { length: 127 }).notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    sha256: varchar("sha256", { length: 64 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("files_storage_key_key").on(t.storageKey),
    index("files_uploader_id_created_at_idx").on(t.uploaderId, t.createdAt),
    foreignKey({
      name: "files_uploader_id_fkey",
      columns: [t.uploaderId],
      foreignColumns: [users.id],
    })
      .onDelete("cascade")
      .onUpdate("cascade"),
  ],
);

export const products = appSchema.table(
  "products",
  {
    displayId: integer("display_id").generatedAlwaysAsIdentity({ startWith: 10 }).unique(),
    id: uuid("id").primaryKey(),
    sku: varchar("sku", { length: 80 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    description: text("description").notNull().default(""),
    imageUrl: varchar("image_url", { length: 2048 }),
    imageAlt: varchar("image_alt", { length: 300 }),
    priceToman: bigint("price_toman", { mode: "number" }).notNull(),
    status: productStatus("status").notNull().default("Draft"),
    catalogUpdatedAt: createdAt("catalog_updated_at"),
    createdAt: createdAt(),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [
    uniqueIndex("products_sku_key").on(t.sku),
    uniqueIndex("products_slug_key").on(t.slug),
    check("products_image_pair", sql`(${t.imageUrl} IS NULL) = (${t.imageAlt} IS NULL)`),
    index("products_status_created_at_idx").on(t.status, t.createdAt),
    check("products_price_toman_nonnegative", sql`${t.priceToman} >= 0`),
  ],
);

export const brands = appSchema.table(
  "brands",
  {
    displayId: integer("display_id").generatedAlwaysAsIdentity({ startWith: 10 }).unique(),
    slug: varchar("slug", { length: 80 }).primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    featuredPosition: integer("featured_position"),
  },
  (t) => [
    check("brands_valid", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(btrim(${t.name})) > 0`),
    check("brands_featured_position_valid", sql`${t.featuredPosition} >= 0`),
  ],
);

export const productBrands = appSchema.table(
  "product_brands",
  {
    productId: uuid("product_id").primaryKey().references(() => products.id, { onDelete: "cascade" }),
    brandSlug: varchar("brand_slug", { length: 80 }).notNull().references(() => brands.slug, { onDelete: "restrict" }),
  },
  (t) => [index("product_brands_brand_idx").on(t.brandSlug)],
);

export const productGalleryImages = appSchema.table(
  "product_gallery_images",
  {
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    url: varchar("url", { length: 2048 }).notNull(),
    alt: varchar("alt", { length: 300 }).notNull(),
    title: varchar("title", { length: 200 }),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.position] }),
    check("product_gallery_images_valid", sql`${t.position} >= 0 AND length(btrim(${t.alt})) > 0 AND length(btrim(${t.url})) > 0`),
  ],
);

export const productSpecifications = appSchema.table(
  "product_specifications",
  {
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    key: varchar("key", { length: 80 }).notNull(),
    label: varchar("label", { length: 120 }).notNull(),
    value: varchar("value", { length: 300 }).notNull(),
    filterable: boolean("filterable").notNull().default(false),
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.key] }),
    check("product_specifications_valid", sql`${t.position} >= 0 AND length(btrim(${t.key})) > 0 AND length(btrim(${t.label})) > 0 AND length(btrim(${t.value})) > 0`),
  ],
);

export const relatedProducts = appSchema.table(
  "related_products",
  {
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    relatedProductId: uuid("related_product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.relatedProductId] }),
    index("related_products_target_idx").on(t.relatedProductId),
    check("related_products_valid", sql`${t.productId} <> ${t.relatedProductId} AND ${t.position} >= 0`),
  ],
);

export const productVariants = appSchema.table(
  "product_variants",
  {
    id: uuid("id").primaryKey(),
    productId: uuid("product_id").notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    sku: varchar("sku", { length: 80 }).notNull(),
    optionLabel: varchar("option_label", { length: 120 }),
    priceToman: bigint("price_toman", { mode: "number" }).notNull(),
    createdAt: createdAt(),
    updatedAt: createdAt("updated_at"),
  },
  (t) => [
    foreignKey({
      name: "product_variants_product_id_fkey",
      columns: [t.productId],
      foreignColumns: [products.id],
    }).onDelete("cascade"),
    uniqueIndex("product_variants_sku_key").on(t.sku),
    index("product_variants_product_id_idx").on(t.productId),
    check("product_variants_default_identity", sql`${t.isDefault} = (${t.id} = ${t.productId})`),
    check("product_variants_price_toman_nonnegative", sql`${t.priceToman} >= 0`),
  ],
);

export const categories = appSchema.table(
  "categories",
  {
    id: uuid("id").primaryKey(),
    parentId: uuid("parent_id"),
    path: varchar("path", { length: 295 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
  },
  (t) => [
    foreignKey({
      name: "categories_parent_id_fkey",
      columns: [t.parentId],
      foreignColumns: [t.id],
    }).onDelete("restrict"),
    uniqueIndex("categories_slug_key").on(t.slug),
    uniqueIndex("categories_path_key").on(t.path),
    index("categories_parent_id_idx").on(t.parentId),
  ],
);

export const categoryProducts = appSchema.table(
  "category_products",
  {
    categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.categoryId, t.productId] }),
    index("category_products_product_id_idx").on(t.productId),
  ],
);

export const stockItems = appSchema.table(
  "stock_items",
  {
    variantId: uuid("variant_id").primaryKey().references(() => productVariants.id, { onDelete: "restrict" }),
    onHand: integer("on_hand").notNull().default(0),
    reserved: integer("reserved").notNull().default(0),
    lowThreshold: integer("low_threshold").notNull().default(5),
  },
  (t) => [
    check("stock_items_available_nonnegative", sql`${t.onHand} >= ${t.reserved} AND ${t.reserved} >= 0`),
    check("stock_items_threshold_nonnegative", sql`${t.lowThreshold} >= 0`),
  ],
);

export const stockAdjustments = appSchema.table(
  "stock_adjustments",
  {
    id: uuid("id").primaryKey(),
    variantId: uuid("variant_id").notNull().references(() => productVariants.id, { onDelete: "restrict" }),
    actorId: uuid("actor_id").notNull(),
    delta: integer("delta").notNull(),
    reason: varchar("reason", { length: 300 }).notNull(),
    balanceAfter: integer("balance_after").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("stock_adjustments_variant_created_idx").on(t.variantId, t.createdAt),
    check("stock_adjustments_valid_amounts", sql`${t.delta} <> 0 AND ${t.balanceAfter} >= 0`),
  ],
);

export const carts = appSchema.table(
  "carts",
  {
    id: uuid("id").primaryKey(),
    expiresAt: timestamptz("expires_at").notNull(),
    customerId: uuid("customer_id").unique().references(() => customers.id, { onDelete: "cascade" }),
  },
  (t) => [index("carts_expires_at_idx").on(t.expiresAt)],
);

export const cartLines = appSchema.table(
  "cart_lines",
  {
    cartId: uuid("cart_id").notNull().references(() => carts.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id").notNull().references(() => productVariants.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.cartId, t.variantId] }),
    index("cart_lines_variant_id_idx").on(t.variantId),
    check("cart_lines_quantity", sql`${t.quantity} BETWEEN 1 AND 99`),
  ],
);

export const deliveryRates = appSchema.table(
  "delivery_rates",
  {
    id: uuid("id").primaryKey(),
    method: varchar("method", { length: 80 }).notNull(),
    label: varchar("label", { length: 120 }).notNull(),
    province: varchar("province", { length: 80 }),
    city: varchar("city", { length: 80 }),
    priceToman: bigint("price_toman", { mode: "number" }).notNull(),
    freeAtToman: bigint("free_at_toman", { mode: "number" }),
    etaDays: integer("eta_days").notNull(),
    active: boolean("active").notNull().default(true),
  },
  (t) => [
    unique("delivery_rates_method_destination_key").on(t.method, t.province, t.city).nullsNotDistinct(),
    check("delivery_rates_city_requires_province", sql`${t.city} IS NULL OR ${t.province} IS NOT NULL`),
    check("delivery_rates_valid_terms", sql`${t.priceToman} BETWEEN 0 AND 9007199254740991 AND (${t.freeAtToman} IS NULL OR ${t.freeAtToman} BETWEEN 0 AND 9007199254740991) AND ${t.etaDays} >= 1`),
  ],
);

export const orderStatus = appSchema.enum("OrderStatus", ORDER_STATUSES);

export const orders = appSchema.table(
  "orders",
  {
    id: uuid("id").primaryKey(),
    number: integer("number").notNull().generatedByDefaultAsIdentity(),
    cartId: uuid("cart_id").notNull(),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    status: orderStatus("status").notNull().default("pending_payment"),
    staffArchivedAt: timestamptz("staff_archived_at"),
    address: jsonb("address").$type<ShippingAddressSnapshot>().notNull(),
    shipping: jsonb("shipping").$type<ShippingQuoteSnapshot>().notNull(),
    itemsTotalToman: numeric("items_total_toman", { precision: 24, scale: 0 }).notNull(),
    payableToman: numeric("payable_toman", { precision: 24, scale: 0 }).notNull(),
    discountToman: numeric("discount_toman", { precision: 24, scale: 0 }).notNull().default("0"),
    reservationExpiresAt: timestamptz("reservation_expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: createdAt("updated_at"),
  },
  (t) => [
    uniqueIndex("orders_number_key").on(t.number),
    index("orders_customer_number_idx").on(t.customerId, t.number),
    index("orders_expiry_idx").on(t.reservationExpiresAt).where(sql`${t.status} = 'pending_payment'`),
    check("orders_totals_valid", sql`${t.payableToman} + ${t.discountToman} >= ${t.itemsTotalToman} AND ${t.itemsTotalToman} >= 0 AND ${t.payableToman} >= 0 AND ${t.discountToman} >= 0`),
  ],
);

export const orderLines = appSchema.table(
  "order_lines",
  {
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
    variantId: uuid("variant_id").notNull().references(() => productVariants.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 200 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
    optionLabel: varchar("option_label", { length: 120 }),
    quantity: integer("quantity").notNull(),
    priceToman: bigint("price_toman", { mode: "number" }).notNull(),
    listPriceToman: bigint("list_price_toman", { mode: "number" }),
  },
  (t) => [
    primaryKey({ columns: [t.orderId, t.variantId] }),
    index("order_lines_variant_id_idx").on(t.variantId),
    check("order_lines_list_price_valid", sql`${t.listPriceToman} >= ${t.priceToman}`),
    check("order_lines_valid_amounts", sql`${t.quantity} > 0 AND ${t.priceToman} >= 0`),
  ],
);

export const fulfillmentEvents = appSchema.table(
  "fulfillment_events",
  {
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
    status: orderStatus("status").notNull(),
    actorId: uuid("actor_id").notNull(),
    carrier: varchar("carrier", { length: 100 }),
    trackingCode: varchar("tracking_code", { length: 100 }),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.orderId, t.status] }),
    check("fulfillment_events_valid_status", sql`${t.status} IN ('processing', 'shipped', 'delivered')`),
    check("fulfillment_events_tracking", sql`(${t.status} = 'shipped' AND ${t.carrier} IS NOT NULL AND ${t.trackingCode} IS NOT NULL) OR (${t.status} <> 'shipped' AND ${t.carrier} IS NULL AND ${t.trackingCode} IS NULL)`),
  ],
);

export const paymentAttempts = appSchema.table(
  "payment_attempts",
  {
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
    provider: varchar("provider", { length: 80 }).notNull(),
    authority: varchar("authority", { length: 180 }).notNull(),
    amountToman: numeric("amount_toman", { precision: 24, scale: 0 }).notNull(),
    createdAt: createdAt(),
    nextCheckAt: timestamptz("next_check_at").notNull().default(sql`CURRENT_TIMESTAMP + interval '5 minutes'`),
    resolvedAt: timestamptz("resolved_at"),
  },
  (t) => [
    primaryKey({ columns: [t.provider, t.authority] }),
    index("payment_attempts_due_idx").on(t.provider, t.nextCheckAt).where(sql`${t.resolvedAt} IS NULL`),
    index("payment_attempts_order_idx").on(t.orderId),
    uniqueIndex("payment_attempts_sandbox_order_key").on(t.orderId).where(sql`${t.provider} = 'zarinpal-sandbox'`),
    check("payment_attempts_positive_amount", sql`${t.amountToman} > 0`),
  ],
);

export const orderNotificationOutbox = appSchema.table(
  "order_notification_outbox",
  {
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
    kind: varchar("kind", { length: 50 }).notNull(),
    createdAt: createdAt(),
    nextDeliveryAt: timestamptz("next_delivery_at").notNull().defaultNow(),
    deliveredAt: timestamptz("delivered_at"),
    deliveryAttempts: integer("delivery_attempts").notNull().default(0),
  },
  (t) => [
    index("order_notification_outbox_due_idx").on(t.nextDeliveryAt).where(sql`${t.deliveredAt} IS NULL`),
    primaryKey({ columns: [t.orderId, t.kind] }),
    check("order_notification_outbox_kind", sql`${t.kind} IN ('payment_receipt')`),
  ],
);

export const paymentReceiptOutcome = appSchema.enum("PaymentReceiptOutcome", [
  "applied", "amount_mismatch", "reservation_expired", "order_closed",
]);

export const paymentReceipts = appSchema.table(
  "payment_receipts",
  {
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
    provider: varchar("provider", { length: 80 }).notNull(),
    reference: varchar("reference", { length: 180 }).notNull(),
    amountToman: numeric("amount_toman", { precision: 24, scale: 0 }).notNull(),
    outcome: paymentReceiptOutcome("outcome").notNull(),
    recordedAt: createdAt("recorded_at"),
  },
  (t) => [
    primaryKey({ columns: [t.provider, t.reference] }),
    index("payment_receipts_order_idx").on(t.orderId),
    uniqueIndex("payment_receipts_applied_order_key").on(t.orderId).where(sql`${t.outcome} = 'applied'`),
    check("payment_receipts_amount_nonnegative", sql`${t.amountToman} >= 0`),
  ],
);

export type UserRow = typeof users.$inferSelect;
export type AuthSessionRow = typeof authSessions.$inferSelect;
export type FileRow = typeof files.$inferSelect;
export type ProductRow = typeof products.$inferSelect;

export const customerOtpChallenges = appSchema.table(
  "customer_otp_challenges",
  {
    id: uuid("id").primaryKey(),
    mobile: varchar("mobile", { length: 11 }).notNull(),
    codeHash: varchar("code_hash", { length: 64 }).notNull(),
    expiresAt: timestamptz("expires_at").notNull(),
    attemptsRemaining: integer("attempts_remaining").notNull(),
    consumed: boolean("consumed").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("customer_otp_challenges_mobile_created_idx").on(t.mobile, t.createdAt),
    check("customer_otp_challenges_attempts_valid", sql`${t.attemptsRemaining} >= 0`),
    check("customer_otp_challenges_expiry_valid", sql`${t.expiresAt} > ${t.createdAt}`),
  ],
);

export const customers = appSchema.table("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  mobile: varchar("mobile", { length: 11 }).notNull().unique(),
  displayName: varchar("display_name", { length: 120 }),
  createdAt: createdAt(),
});

export const customerSessions = appSchema.table(
  "customer_sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    expiresAt: timestamptz("expires_at").notNull(),
  },
  (t) => [
    index("customer_sessions_customer_id_idx").on(t.customerId),
    index("customer_sessions_expiry_idx").on(t.expiresAt),
    check("customer_sessions_expiry_valid", sql`${t.expiresAt} > ${t.createdAt}`),
  ],
);

export const reviewStatus = appSchema.enum("ReviewStatus", ["pending", "approved", "rejected"]);

export const productReviews = appSchema.table("product_reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
  author: varchar("author", { length: 120 }).notNull(),
  rating: integer("rating").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  body: text("body").notNull(),
  pros: varchar("pros", { length: reviewNoteMaxLength }),
  cons: varchar("cons", { length: reviewNoteMaxLength }),
  status: reviewStatus("status").notNull().default("pending"),
  createdAt: createdAt(),
}, (t) => [
  check("product_reviews_rating_range", sql`${t.rating} BETWEEN 1 AND 5`),
  index("product_reviews_customer_created_idx").on(t.customerId, t.createdAt, t.id),
  index("product_reviews_product_status_created_idx").on(t.productId, t.status, t.createdAt),
    uniqueIndex("product_reviews_product_customer_key").on(t.productId, t.customerId),
]);

export const productQuestionStatus = appSchema.enum("ProductQuestionStatus", [
  "pending",
  "approved",
  "rejected",
]);

export const productQuestions = appSchema.table(
  "product_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    body: varchar("body", { length: 1000 }).notNull(),
    answer: varchar("answer", { length: 2000 }),
    status: productQuestionStatus("status").notNull().default("pending"),
    createdAt: createdAt(),
  },
  (t) => [
    check("product_questions_nonblank_body", sql`length(btrim(${t.body})) > 0`),
    check("product_questions_nonblank_answer", sql`${t.answer} IS NULL OR length(btrim(${t.answer})) > 0`),
    index("product_questions_product_status_created_idx").on(t.productId, t.status, t.createdAt, t.id),
  ],
);

export const customerAddresses = appSchema.table("customer_addresses", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 80 }).notNull(),
  address: jsonb("address").$type<ShippingAddressSnapshot>().notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [index("customer_addresses_customer_idx").on(t.customerId, t.createdAt), uniqueIndex("customer_addresses_one_default_key").on(t.customerId).where(sql`${t.isDefault}`)]);

export const previewFixtureRuns = appSchema.table("preview_fixture_runs", {
  key: varchar("key", { length: 100 }).primaryKey(),
  createdAt: createdAt(),
});

export const wishlistItems = appSchema.table("wishlist_items", {
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
}, (t) => [
  primaryKey({ columns: [t.customerId, t.productId] }),
  index("wishlist_items_customer_created_idx").on(t.customerId, t.createdAt),
  index("wishlist_items_product_idx").on(t.productId),
]);

export const unitDiscountMode = appSchema.enum("UnitDiscountMode", ["fixed", "percent"]);

export const productDiscounts = appSchema.table("product_discounts", {
  productId: uuid("product_id").primaryKey().references(() => products.id, { onDelete: "cascade" }),
  mode: unitDiscountMode("mode").notNull(),
  value: bigint("value", { mode: "number" }).notNull(),
  maxDiscountToman: bigint("max_discount_toman", { mode: "number" }),
  startsAt: timestamptz("starts_at"),
  endsAt: timestamptz("ends_at"),
}, (t) => [
  check("product_discounts_value_valid", sql`${t.value} BETWEEN 1 AND 9007199254740991 AND (${t.mode} <> 'percent' OR ${t.value} <= 100)`),
  check("product_discounts_cap_valid", sql`${t.maxDiscountToman} BETWEEN 1 AND 9007199254740991`),
  check("product_discounts_dates_valid", sql`${t.startsAt} < ${t.endsAt}`),
]);

export const couponType = appSchema.enum("CouponType", ["fixed", "percent", "free_shipping"]);
export const couponApplyMode = appSchema.enum("CouponApplyMode", ["code", "automatic"]);

export const coupons = appSchema.table("coupons", {
  id: uuid("id").defaultRandom().primaryKey(),
  label: varchar("label", { length: 120 }).notNull(),
  code: varchar("code", { length: 80 }).unique(),
  applyMode: couponApplyMode("apply_mode").notNull(),
  type: couponType("type").notNull(),
  value: bigint("value", { mode: "number" }).notNull(),
  minOrderToman: bigint("min_order_toman", { mode: "number" }).notNull().default(0),
  maxDiscountToman: bigint("max_discount_toman", { mode: "number" }),
  totalLimit: integer("total_limit"),
  customerLimit: integer("customer_limit"),
  startsAt: timestamptz("starts_at"),
  endsAt: timestamptz("ends_at"),
  active: boolean("active").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [
  check("coupons_code_matches_apply_mode", sql`(${t.applyMode} = 'automatic' AND ${t.code} IS NULL) OR (${t.applyMode} = 'code' AND ${t.code} IS NOT NULL AND ${t.code} ~ '^[A-Z0-9][A-Z0-9_-]{0,79}$')`),
  check("coupons_value_valid", sql`(${t.type} = 'free_shipping' AND ${t.value} = 0) OR (${t.type} = 'percent' AND ${t.value} BETWEEN 1 AND 100) OR (${t.type} = 'fixed' AND ${t.value} BETWEEN 1 AND 9007199254740991)`),
  check("coupons_amounts_valid", sql`${t.minOrderToman} BETWEEN 0 AND 9007199254740991 AND (${t.maxDiscountToman} IS NULL OR ${t.maxDiscountToman} BETWEEN 1 AND 9007199254740991)`),
  check("coupons_limits_valid", sql`(${t.totalLimit} IS NULL OR ${t.totalLimit} > 0) AND (${t.customerLimit} IS NULL OR ${t.customerLimit} > 0)`),
  check("coupons_dates_valid", sql`${t.startsAt} < ${t.endsAt}`),
]);

export const couponProducts = appSchema.table("coupon_products", {
  couponId: uuid("coupon_id").notNull().references(() => coupons.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
}, (t) => [primaryKey({ columns: [t.couponId, t.productId] })]);

export const couponCategories = appSchema.table("coupon_categories", {
  couponId: uuid("coupon_id").notNull().references(() => coupons.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "restrict" }),
}, (t) => [primaryKey({ columns: [t.couponId, t.categoryId] })]);

export const couponRedemptions = appSchema.table("coupon_redemptions", {
  orderId: uuid("order_id").primaryKey().references(() => orders.id, { onDelete: "restrict" }),
  couponId: uuid("coupon_id").notNull().references(() => coupons.id, { onDelete: "restrict" }),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
  itemsDiscountToman: numeric("items_discount_toman", { precision: 24, scale: 0 }).notNull(),
  shippingDiscountToman: numeric("shipping_discount_toman", { precision: 24, scale: 0 }).notNull(),
  createdAt: createdAt(),
}, (t) => [
  index("coupon_redemptions_coupon_customer_idx").on(t.couponId, t.customerId),
  check("coupon_redemptions_positive_discount", sql`${t.itemsDiscountToman} >= 0 AND ${t.shippingDiscountToman} >= 0 AND ${t.itemsDiscountToman} + ${t.shippingDiscountToman} > 0`),
]);

export const productSlugs = appSchema.table("product_slugs", {
  slug: varchar("slug", { length: 160 }).primaryKey(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
}, (t) => [index("product_slugs_product_idx").on(t.productId)]);

export const productSeo = appSchema.table("product_seo", {
  productId: uuid("product_id").primaryKey().references(() => products.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 120 }),
  description: varchar("description", { length: 320 }),
  heading: varchar("heading", { length: 200 }),
  pageTitle: varchar("page_title", { length: 120 }),
  coverTitle: varchar("cover_title", { length: 200 }),
  synonyms: varchar("synonyms", { length: 500 }),
  tags: varchar("tags", { length: 500 }),
  noindex: boolean("noindex").notNull().default(false),
  updatedAt: createdAt("updated_at"),
});

export const returnStatus = appSchema.enum("ReturnStatus", ["requested", "approved", "rejected", "received", "refunded"]);

export const returnRequests = appSchema.table("return_requests", {
  id: uuid("id").primaryKey(),
  orderId: uuid("order_id").notNull(),
  variantId: uuid("variant_id").notNull(),
  quantity: integer("quantity").notNull(),
  reason: varchar("reason", { length: 120 }).notNull(),
  description: varchar("description", { length: 3000 }).notNull(),
  status: returnStatus("status").notNull().default("requested"),
  createdAt: createdAt(),
}, (t) => [
  foreignKey({ columns: [t.orderId, t.variantId], foreignColumns: [orderLines.orderId, orderLines.variantId] }).onDelete("restrict"),
  unique("return_requests_order_line_key").on(t.orderId, t.variantId),
  index("return_requests_status_created_idx").on(t.status, t.createdAt),
  check("return_requests_quantity_positive", sql`${t.quantity} > 0`),
]);

export const wallets = appSchema.table("wallets", {
  customerId: uuid("customer_id").primaryKey().references(() => customers.id, { onDelete: "restrict" }),
  balanceToman: numeric("balance_toman", { precision: 24, scale: 0 }).notNull(),
}, (t) => [
  check("wallets_balance_nonnegative", sql`${t.balanceToman} >= 0`),
]);

export const walletEntries = appSchema.table("wallet_entries", {
  returnId: uuid("return_id").primaryKey().references(() => returnRequests.id, { onDelete: "restrict" }),
  customerId: uuid("customer_id").notNull().references(() => wallets.customerId, { onDelete: "restrict" }),
  actorId: uuid("actor_id").notNull(),
  amountToman: numeric("amount_toman", { precision: 24, scale: 0 }).notNull(),
  balanceAfterToman: numeric("balance_after_toman", { precision: 24, scale: 0 }).notNull(),
  createdAt: createdAt(),
}, (t) => [
  index("wallet_entries_customer_created_idx").on(t.customerId, t.createdAt),
  check("wallet_entries_credit_valid", sql`${t.amountToman} > 0 AND ${t.balanceAfterToman} >= ${t.amountToman}`),
]);

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const productVideos = appSchema.table("product_videos", {
  productId: uuid("product_id").primaryKey().references(() => products.id, { onDelete: "cascade" }),
  fileName: varchar("file_name", { length: 200 }).notNull(),
  bytes: bytea("bytes").notNull(),
}, (t) => [
  check("product_videos_size_limit", sql`octet_length(${t.bytes}) BETWEEN 16 AND 20000000`),
]);


export const productReviewMedia = appSchema.table("product_review_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  reviewId: uuid("review_id").notNull().references(() => productReviews.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  mediaType: varchar("media_type", { length: 24 }).notNull(),
  bytes: bytea("bytes").notNull(),
}, (t) => [
  uniqueIndex("product_review_media_review_position_key").on(t.reviewId, t.position),
  check("product_review_media_position_range", sql`${t.position} BETWEEN 0 AND 4`),
  check("product_review_media_supported_type", sql`${t.mediaType} IN ('image/jpeg', 'image/png', 'image/webp', 'video/mp4')`),
  check("product_review_media_size", sql`octet_length(${t.bytes}) BETWEEN 1 AND CASE WHEN ${t.mediaType} = 'video/mp4' THEN 50000000 ELSE 5000000 END`),
]);

export const returnEvidenceFiles = appSchema.table("return_evidence_files", {
  id: uuid("id").primaryKey(),
  returnId: uuid("return_id").notNull().references(() => returnRequests.id, { onDelete: "restrict" }),
  mediaType: varchar("media_type", { length: 24 }).notNull(),
  bytes: bytea("bytes").notNull(),
  createdAt: createdAt(),
}, (t) => [
  index("return_evidence_files_return_id_idx").on(t.returnId),
  check("return_evidence_files_supported_media", sql`${t.mediaType} IN ('image/jpeg', 'image/png', 'image/webp', 'video/mp4')`),
  check("return_evidence_files_size", sql`octet_length(${t.bytes}) BETWEEN 1 AND CASE WHEN ${t.mediaType} = 'video/mp4' THEN 50000000 ELSE 5000000 END`),
]);

export const returnStaffNotes = appSchema.table("return_staff_notes", {
  id: uuid("id").primaryKey(),
  returnId: uuid("return_id").notNull().references(() => returnRequests.id, { onDelete: "restrict" }),
  actorId: uuid("actor_id").notNull(),
  author: text("author").notNull(),
  note: varchar("note", { length: 2000 }).notNull(),
  createdAt: createdAt(),
}, (t) => [
  index("return_staff_notes_return_created_idx").on(t.returnId, t.createdAt),
  check("return_staff_notes_nonempty", sql`length(btrim(${t.note})) > 0`),
]);

export const faqEntries = appSchema.table("faq_entries", {
  id: uuid("id").primaryKey(),
  question: varchar("question", { length: 200 }).notNull(),
  answer: varchar("answer", { length: 3000 }).notNull(),
  position: integer("position").notNull().default(0),
  published: boolean("published").notNull().default(false),
}, (t) => [
  index("faq_entries_public_position_idx").on(t.position, t.id).where(sql`${t.published}`),
  check("faq_entries_valid_content", sql`length(btrim(${t.question})) > 0 AND length(btrim(${t.answer})) > 0 AND ${t.position} >= 0`),
]);

export const contactMessages = appSchema.table("contact_messages", {
  id: uuid("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 254 }).notNull(),
  subject: varchar("subject", { length: 160 }).notNull(),
  message: varchar("message", { length: 3000 }).notNull(),
  createdAt: createdAt(),
}, (t) => [
  index("contact_messages_created_idx").on(t.createdAt, t.id),
  index("contact_messages_email_created_idx").on(t.email, t.createdAt),
]);

export const ticketStatus = appSchema.enum("TicketStatus", ticketStatuses);
export const ticketPriority = appSchema.enum("TicketPriority", ticketPriorities);
export const ticketSender = appSchema.enum("TicketSender", ["customer", "staff"]);

export const supportTickets = appSchema.table("support_tickets", {
  id: uuid("id").primaryKey(),
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "restrict" }),
  assigneeId: uuid("assignee_id").references(() => users.id, { onDelete: "set null" }),
  subject: varchar("subject", { length: 160 }).notNull(),
  priority: ticketPriority("priority").notNull().default("normal"),
  status: ticketStatus("status").notNull().default("open"),
  createdAt: createdAt(),
}, (t) => [
  index("support_tickets_customer_created_idx").on(t.customerId, t.createdAt, t.id),
  index("support_tickets_status_created_idx").on(t.status, t.createdAt, t.id),
]);

export const supportTicketMessages = appSchema.table("support_ticket_messages", {
  id: uuid("id").primaryKey(),
  ticketId: uuid("ticket_id").notNull().references(() => supportTickets.id, { onDelete: "restrict" }),
  sender: ticketSender("sender").notNull(),
  authorId: uuid("author_id").notNull(),
  body: varchar("body", { length: 3000 }).notNull(),
  createdAt: createdAt(),
}, (t) => [
  index("support_ticket_messages_ticket_created_idx").on(t.ticketId, t.createdAt, t.id),
]);

export const magazinePostStatus = appSchema.enum("MagazinePostStatus", ["draft", "scheduled", "published"]);

export const supportTicketAttachments = appSchema.table(
  "support_ticket_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ticketId: uuid("ticket_id").notNull().references(() => supportTickets.id, { onDelete: "cascade" }),
    mediaType: varchar("media_type", { length: 40 }).notNull(),
    bytes: bytea("bytes").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("support_ticket_attachments_ticket_idx").on(t.ticketId, t.createdAt),
    check("support_ticket_attachments_valid", sql`${t.mediaType} in ('image/jpeg','image/png','image/webp') AND octet_length(${t.bytes}) BETWEEN 1 AND 5242880`),
  ],
);

export const magazinePosts = appSchema.table("magazine_posts", {
  id: uuid("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  excerpt: varchar("excerpt", { length: 500 }).notNull(),
  body: text("body").notNull(),
  author: varchar("author", { length: 120 }).notNull(),
  status: magazinePostStatus("status").notNull().default("draft"),
  publishAt: timestamptz("publish_at"),
}, (t) => [
  index("magazine_posts_publication_idx").on(t.status, t.publishAt, t.id),
  check("magazine_posts_publication_required", sql`${t.status} = 'draft' OR ${t.publishAt} IS NOT NULL`),
]);

export const newsletterSubscribers = appSchema.table(
  "newsletter_subscribers",
  {
    email: varchar("email", { length: 254 }).primaryKey(),
    consentedAt: createdAt("consented_at"),
  },
  (t) => [
    check("newsletter_subscribers_canonical_email", sql`${t.email} = lower(btrim(${t.email})) AND length(${t.email}) > 0`),
  ],
);

export const magazineTopicKind = appSchema.enum("MagazineTopicKind", ["category", "tag"]);

export const magazineTopics = appSchema.table(
  "magazine_topics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    kind: magazineTopicKind("kind").notNull(),
    slug: varchar("slug", { length: 100 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
  },
  (t) => [
    uniqueIndex("magazine_topics_kind_slug_key").on(t.kind, t.slug),
    check("magazine_topics_valid", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(btrim(${t.name})) > 0`),
  ],
);

export const magazinePostTopics = appSchema.table(
  "magazine_post_topics",
  {
    postId: uuid("post_id").notNull().references(() => magazinePosts.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id").notNull().references(() => magazineTopics.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.topicId] }),
    index("magazine_post_topics_topic_idx").on(t.topicId),
  ],
);

export const magazinePostProducts = appSchema.table("magazine_post_products", {
  postId: uuid("post_id").notNull().references(() => magazinePosts.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
}, (t) => [
  primaryKey({ columns: [t.postId, t.productId] }),
  check("magazine_post_products_position", sql`${t.position} >= 0`),
]);

export const storefrontPromotions = appSchema.table(
  "storefront_promotions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: varchar("title", { length: 160 }).notNull(),
    description: varchar("description", { length: 300 }).notNull(),
    href: varchar("href", { length: 500 }).notNull(),
    actionLabel: varchar("action_label", { length: 80 }).notNull(),
    imageUrl: varchar("image_url", { length: 2048 }).notNull(),
    imageAlt: varchar("image_alt", { length: 300 }).notNull(),
    device: varchar("device", { length: 8 }).notNull().default("both"),
    textColor: varchar("text_color", { length: 7 }).notNull().default("#ffffff"),
    buttonColor: varchar("button_color", { length: 7 }).notNull().default("#f7bb45"),
    buttonTextColor: varchar("button_text_color", { length: 7 }).notNull().default("#222831"),
    textPosition: varchar("text_position", { length: 8 }).notNull().default("start"),
    buttonPosition: varchar("button_position", { length: 8 }).notNull().default("start"),
    position: integer("position").notNull(),
    enabled: boolean("enabled").notNull().default(false),
    startsAt: timestamptz("starts_at"),
    endsAt: timestamptz("ends_at"),
  },
  (t) => [
    index("storefront_promotions_order_idx").on(t.enabled, t.position, t.id),
    check("storefront_promotions_valid", sql`${t.position} >= 0 AND (${t.startsAt} IS NULL OR ${t.endsAt} IS NULL OR ${t.startsAt} < ${t.endsAt})`),
  ],
);

export const storefrontPages = appSchema.table("storefront_pages", {
  id: uuid("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  body: text("body").notNull(),
  seoTitle: varchar("seo_title", { length: 120 }),
  seoDescription: varchar("seo_description", { length: 320 }),
  noindex: boolean("noindex").notNull().default(false),
  publishedAt: timestamptz("published_at"),
  showInFooter: boolean("show_in_footer").notNull().default(false),
  footerPosition: integer("footer_position").notNull().default(0),
  updatedAt: createdAt("updated_at"),
}, (t) => [
  index("storefront_pages_footer_position_idx").on(t.footerPosition, t.id).where(sql`${t.showInFooter}`),
  check("storefront_pages_footer_position_positive", sql`${t.footerPosition} >= 0`),
]);

export const storefrontFooterSettings = appSchema.table("storefront_footer_settings", {
  key: varchar("key", { length: 40 }).primaryKey(),
  content: jsonb("content").$type<StorefrontFooter>().notNull(),
});
