ALTER TABLE "originalpal"."products" ADD COLUMN "image_url" varchar(2048);--> statement-breakpoint
ALTER TABLE "originalpal"."products" ADD COLUMN "image_alt" varchar(300);--> statement-breakpoint
ALTER TABLE "originalpal"."products" ADD CONSTRAINT "products_image_pair" CHECK (("originalpal"."products"."image_url" IS NULL) = ("originalpal"."products"."image_alt" IS NULL));