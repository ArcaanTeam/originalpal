CREATE TABLE "originalpal"."product_specifications" (
	"product_id" uuid NOT NULL,
	"key" varchar(80) NOT NULL,
	"label" varchar(120) NOT NULL,
	"value" varchar(300) NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "product_specifications_product_id_key_pk" PRIMARY KEY("product_id","key"),
	CONSTRAINT "product_specifications_valid" CHECK ("originalpal"."product_specifications"."position" >= 0 AND length(btrim("originalpal"."product_specifications"."key")) > 0 AND length(btrim("originalpal"."product_specifications"."label")) > 0 AND length(btrim("originalpal"."product_specifications"."value")) > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_specifications" ADD CONSTRAINT "product_specifications_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;