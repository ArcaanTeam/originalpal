CREATE TABLE "originalpal"."stock_adjustments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"variant_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"delta" integer NOT NULL,
	"reason" varchar(300) NOT NULL,
	"balance_after" integer NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "stock_adjustments_valid_amounts" CHECK ("originalpal"."stock_adjustments"."delta" <> 0 AND "originalpal"."stock_adjustments"."balance_after" >= 0)
);
--> statement-breakpoint
CREATE TABLE "originalpal"."stock_items" (
	"variant_id" uuid PRIMARY KEY NOT NULL,
	"on_hand" integer DEFAULT 0 NOT NULL,
	"reserved" integer DEFAULT 0 NOT NULL,
	"low_threshold" integer DEFAULT 5 NOT NULL,
	CONSTRAINT "stock_items_available_nonnegative" CHECK ("originalpal"."stock_items"."on_hand" >= "originalpal"."stock_items"."reserved" AND "originalpal"."stock_items"."reserved" >= 0),
	CONSTRAINT "stock_items_threshold_nonnegative" CHECK ("originalpal"."stock_items"."low_threshold" >= 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."stock_adjustments" ADD CONSTRAINT "stock_adjustments_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "originalpal"."product_variants"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."stock_items" ADD CONSTRAINT "stock_items_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "originalpal"."product_variants"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stock_adjustments_variant_created_idx" ON "originalpal"."stock_adjustments" USING btree ("variant_id","created_at");