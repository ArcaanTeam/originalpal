CREATE TYPE "originalpal"."ProductStatus" AS ENUM('Draft', 'Published', 'Archived');--> statement-breakpoint
CREATE TABLE "originalpal"."products" (
	"id" uuid PRIMARY KEY NOT NULL,
	"sku" varchar(80) NOT NULL,
	"slug" varchar(160) NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price_toman" bigint NOT NULL,
	"status" "originalpal"."ProductStatus" DEFAULT 'Draft' NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "products_price_toman_nonnegative" CHECK ("price_toman" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "products_sku_key" ON "originalpal"."products" USING btree ("sku");--> statement-breakpoint
CREATE UNIQUE INDEX "products_slug_key" ON "originalpal"."products" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "products_status_created_at_idx" ON "originalpal"."products" USING btree ("status","created_at");
