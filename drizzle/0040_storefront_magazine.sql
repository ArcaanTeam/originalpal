CREATE TYPE "originalpal"."MagazinePostStatus" AS ENUM('draft', 'scheduled', 'published');--> statement-breakpoint
CREATE TABLE "originalpal"."magazine_post_products" (
	"post_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "magazine_post_products_post_id_product_id_pk" PRIMARY KEY("post_id","product_id"),
	CONSTRAINT "magazine_post_products_position" CHECK ("originalpal"."magazine_post_products"."position" >= 0)
);
--> statement-breakpoint
CREATE TABLE "originalpal"."magazine_posts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"slug" varchar(160) NOT NULL,
	"title" varchar(200) NOT NULL,
	"excerpt" varchar(500) NOT NULL,
	"body" text NOT NULL,
	"author" varchar(120) NOT NULL,
	"status" "originalpal"."MagazinePostStatus" DEFAULT 'draft' NOT NULL,
	"publish_at" timestamp (6) with time zone,
	CONSTRAINT "magazine_posts_slug_unique" UNIQUE("slug"),
	CONSTRAINT "magazine_posts_publication_required" CHECK ("originalpal"."magazine_posts"."status" = 'draft' OR "originalpal"."magazine_posts"."publish_at" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."magazine_post_products" ADD CONSTRAINT "magazine_post_products_post_id_magazine_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "originalpal"."magazine_posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."magazine_post_products" ADD CONSTRAINT "magazine_post_products_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "magazine_posts_publication_idx" ON "originalpal"."magazine_posts" USING btree ("status","publish_at","id");