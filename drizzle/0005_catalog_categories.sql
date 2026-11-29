CREATE TABLE "originalpal"."categories" (
	"id" uuid PRIMARY KEY NOT NULL,
	"parent_id" uuid,
	"path" varchar(295) NOT NULL,
	"name" varchar(120) NOT NULL,
	"slug" varchar(160) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "originalpal"."category_products" (
	"category_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	CONSTRAINT "category_products_category_id_product_id_pk" PRIMARY KEY("category_id","product_id")
);
--> statement-breakpoint
ALTER TABLE "originalpal"."categories" ADD CONSTRAINT "categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "originalpal"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."category_products" ADD CONSTRAINT "category_products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "originalpal"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."category_products" ADD CONSTRAINT "category_products_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "categories_slug_key" ON "originalpal"."categories" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "categories_path_key" ON "originalpal"."categories" USING btree ("path");--> statement-breakpoint
CREATE INDEX "categories_parent_id_idx" ON "originalpal"."categories" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "category_products_product_id_idx" ON "originalpal"."category_products" USING btree ("product_id");