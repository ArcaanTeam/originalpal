CREATE TABLE "originalpal"."brands" (
	"slug" varchar(80) PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	CONSTRAINT "brands_valid" CHECK ("originalpal"."brands"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(btrim("originalpal"."brands"."name")) > 0)
);
--> statement-breakpoint
CREATE TABLE "originalpal"."product_brands" (
	"product_id" uuid PRIMARY KEY NOT NULL,
	"brand_slug" varchar(80) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_brands" ADD CONSTRAINT "product_brands_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."product_brands" ADD CONSTRAINT "product_brands_brand_slug_brands_slug_fk" FOREIGN KEY ("brand_slug") REFERENCES "originalpal"."brands"("slug") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_brands_brand_idx" ON "originalpal"."product_brands" USING btree ("brand_slug");