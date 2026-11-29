CREATE TYPE "originalpal"."CouponApplyMode" AS ENUM('code', 'automatic');--> statement-breakpoint
CREATE TYPE "originalpal"."CouponType" AS ENUM('fixed', 'percent', 'free_shipping');--> statement-breakpoint
CREATE TABLE "originalpal"."coupon_categories" (
	"coupon_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	CONSTRAINT "coupon_categories_coupon_id_category_id_pk" PRIMARY KEY("coupon_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "originalpal"."coupon_products" (
	"coupon_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	CONSTRAINT "coupon_products_coupon_id_product_id_pk" PRIMARY KEY("coupon_id","product_id")
);
--> statement-breakpoint
CREATE TABLE "originalpal"."coupon_redemptions" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"coupon_id" uuid NOT NULL,
	"customer_id" uuid,
	"items_discount_toman" numeric(24, 0) NOT NULL,
	"shipping_discount_toman" numeric(24, 0) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "coupon_redemptions_positive_discount" CHECK ("originalpal"."coupon_redemptions"."items_discount_toman" >= 0 AND "originalpal"."coupon_redemptions"."shipping_discount_toman" >= 0 AND "originalpal"."coupon_redemptions"."items_discount_toman" + "originalpal"."coupon_redemptions"."shipping_discount_toman" > 0)
);
--> statement-breakpoint
CREATE TABLE "originalpal"."coupons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" varchar(120) NOT NULL,
	"code" varchar(80),
	"apply_mode" "originalpal"."CouponApplyMode" NOT NULL,
	"type" "originalpal"."CouponType" NOT NULL,
	"value" bigint NOT NULL,
	"min_order_toman" bigint DEFAULT 0 NOT NULL,
	"max_discount_toman" bigint,
	"total_limit" integer,
	"customer_limit" integer,
	"starts_at" timestamp (6) with time zone,
	"ends_at" timestamp (6) with time zone,
	"active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "coupons_code_unique" UNIQUE("code"),
	CONSTRAINT "coupons_code_matches_apply_mode" CHECK (("originalpal"."coupons"."apply_mode" = 'automatic' AND "originalpal"."coupons"."code" IS NULL) OR ("originalpal"."coupons"."apply_mode" = 'code' AND "originalpal"."coupons"."code" IS NOT NULL AND "originalpal"."coupons"."code" ~ '^[A-Z0-9][A-Z0-9_-]{0,79}$')),
	CONSTRAINT "coupons_value_valid" CHECK (("originalpal"."coupons"."type" = 'free_shipping' AND "originalpal"."coupons"."value" = 0) OR ("originalpal"."coupons"."type" = 'percent' AND "originalpal"."coupons"."value" BETWEEN 1 AND 100) OR ("originalpal"."coupons"."type" = 'fixed' AND "originalpal"."coupons"."value" BETWEEN 1 AND 9007199254740991)),
	CONSTRAINT "coupons_amounts_valid" CHECK ("originalpal"."coupons"."min_order_toman" BETWEEN 0 AND 9007199254740991 AND ("originalpal"."coupons"."max_discount_toman" IS NULL OR "originalpal"."coupons"."max_discount_toman" BETWEEN 1 AND 9007199254740991)),
	CONSTRAINT "coupons_limits_valid" CHECK (("originalpal"."coupons"."total_limit" IS NULL OR "originalpal"."coupons"."total_limit" > 0) AND ("originalpal"."coupons"."customer_limit" IS NULL OR "originalpal"."coupons"."customer_limit" > 0)),
	CONSTRAINT "coupons_dates_valid" CHECK ("originalpal"."coupons"."starts_at" < "originalpal"."coupons"."ends_at")
);
--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_categories" ADD CONSTRAINT "coupon_categories_coupon_id_coupons_id_fk" FOREIGN KEY ("coupon_id") REFERENCES "originalpal"."coupons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_categories" ADD CONSTRAINT "coupon_categories_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "originalpal"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_products" ADD CONSTRAINT "coupon_products_coupon_id_coupons_id_fk" FOREIGN KEY ("coupon_id") REFERENCES "originalpal"."coupons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_products" ADD CONSTRAINT "coupon_products_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_redemptions" ADD CONSTRAINT "coupon_redemptions_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "originalpal"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_redemptions" ADD CONSTRAINT "coupon_redemptions_coupon_id_coupons_id_fk" FOREIGN KEY ("coupon_id") REFERENCES "originalpal"."coupons"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."coupon_redemptions" ADD CONSTRAINT "coupon_redemptions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "originalpal"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "coupon_redemptions_coupon_customer_idx" ON "originalpal"."coupon_redemptions" USING btree ("coupon_id","customer_id");