CREATE TABLE "originalpal"."storefront_pages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"slug" varchar(160) NOT NULL,
	"title" varchar(200) NOT NULL,
	"body" text NOT NULL,
	"seo_title" varchar(120),
	"seo_description" varchar(320),
	"noindex" boolean DEFAULT false NOT NULL,
	"published_at" timestamp (6) with time zone,
	"show_in_footer" boolean DEFAULT false NOT NULL,
	"footer_position" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "storefront_pages_slug_unique" UNIQUE("slug"),
	CONSTRAINT "storefront_pages_footer_position_positive" CHECK ("originalpal"."storefront_pages"."footer_position" >= 0)
);
--> statement-breakpoint
CREATE INDEX "storefront_pages_footer_position_idx" ON "originalpal"."storefront_pages" USING btree ("footer_position","id") WHERE "originalpal"."storefront_pages"."show_in_footer";