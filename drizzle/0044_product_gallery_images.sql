CREATE TABLE "originalpal"."product_gallery_images" (
	"product_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"url" varchar(2048) NOT NULL,
	"alt" varchar(300) NOT NULL,
	CONSTRAINT "product_gallery_images_product_id_position_pk" PRIMARY KEY("product_id","position"),
	CONSTRAINT "product_gallery_images_valid" CHECK ("originalpal"."product_gallery_images"."position" >= 0 AND length(btrim("originalpal"."product_gallery_images"."alt")) > 0 AND length(btrim("originalpal"."product_gallery_images"."url")) > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_gallery_images" ADD CONSTRAINT "product_gallery_images_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;