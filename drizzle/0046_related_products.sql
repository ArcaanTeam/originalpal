CREATE TABLE "originalpal"."related_products" (
	"product_id" uuid NOT NULL,
	"related_product_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "related_products_product_id_related_product_id_pk" PRIMARY KEY("product_id","related_product_id"),
	CONSTRAINT "related_products_valid" CHECK ("originalpal"."related_products"."product_id" <> "originalpal"."related_products"."related_product_id" AND "originalpal"."related_products"."position" >= 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."related_products" ADD CONSTRAINT "related_products_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."related_products" ADD CONSTRAINT "related_products_related_product_id_products_id_fk" FOREIGN KEY ("related_product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "related_products_target_idx" ON "originalpal"."related_products" USING btree ("related_product_id");