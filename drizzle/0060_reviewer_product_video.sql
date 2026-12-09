CREATE TABLE "originalpal"."product_videos" (
	"product_id" uuid PRIMARY KEY NOT NULL,
	"file_name" varchar(200) NOT NULL,
	"bytes" "bytea" NOT NULL,
	CONSTRAINT "product_videos_size_limit" CHECK (octet_length("originalpal"."product_videos"."bytes") BETWEEN 16 AND 20000000)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_videos" ADD CONSTRAINT "product_videos_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;