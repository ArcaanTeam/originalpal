CREATE TABLE "originalpal"."product_seo" (
	"product_id" uuid PRIMARY KEY NOT NULL,
	"title" varchar(120),
	"description" varchar(320),
	"noindex" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_seo" ADD CONSTRAINT "product_seo_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;