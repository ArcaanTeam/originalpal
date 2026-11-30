CREATE TABLE "originalpal"."storefront_promotions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(160) NOT NULL,
	"description" varchar(300) NOT NULL,
	"href" varchar(500) NOT NULL,
	"action_label" varchar(80) NOT NULL,
	"image_url" varchar(2048) NOT NULL,
	"image_alt" varchar(300) NOT NULL,
	"position" integer NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"starts_at" timestamp (6) with time zone,
	"ends_at" timestamp (6) with time zone,
	CONSTRAINT "storefront_promotions_valid" CHECK ("originalpal"."storefront_promotions"."position" >= 0 AND ("originalpal"."storefront_promotions"."starts_at" IS NULL OR "originalpal"."storefront_promotions"."ends_at" IS NULL OR "originalpal"."storefront_promotions"."starts_at" < "originalpal"."storefront_promotions"."ends_at"))
);
--> statement-breakpoint
CREATE INDEX "storefront_promotions_order_idx" ON "originalpal"."storefront_promotions" USING btree ("enabled","position","id");