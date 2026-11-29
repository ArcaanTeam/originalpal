CREATE TYPE "originalpal"."UnitDiscountMode" AS ENUM('fixed', 'percent');--> statement-breakpoint
CREATE TABLE "originalpal"."product_discounts" (
	"product_id" uuid PRIMARY KEY NOT NULL,
	"mode" "originalpal"."UnitDiscountMode" NOT NULL,
	"value" bigint NOT NULL,
	"max_discount_toman" bigint,
	"starts_at" timestamp (6) with time zone,
	"ends_at" timestamp (6) with time zone,
	CONSTRAINT "product_discounts_value_valid" CHECK ("originalpal"."product_discounts"."value" BETWEEN 1 AND 9007199254740991 AND ("originalpal"."product_discounts"."mode" <> 'percent' OR "originalpal"."product_discounts"."value" <= 100)),
	CONSTRAINT "product_discounts_cap_valid" CHECK ("originalpal"."product_discounts"."max_discount_toman" BETWEEN 1 AND 9007199254740991),
	CONSTRAINT "product_discounts_dates_valid" CHECK ("originalpal"."product_discounts"."starts_at" < "originalpal"."product_discounts"."ends_at")
);
--> statement-breakpoint
ALTER TABLE "originalpal"."order_lines" ADD COLUMN "list_price_toman" bigint;--> statement-breakpoint
ALTER TABLE "originalpal"."product_discounts" ADD CONSTRAINT "product_discounts_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."order_lines" ADD CONSTRAINT "order_lines_list_price_valid" CHECK ("originalpal"."order_lines"."list_price_toman" >= "originalpal"."order_lines"."price_toman");