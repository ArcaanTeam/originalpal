CREATE TABLE "originalpal"."product_review_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"review_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"media_type" varchar(24) NOT NULL,
	"bytes" "bytea" NOT NULL,
	CONSTRAINT "product_review_media_position_range" CHECK ("originalpal"."product_review_media"."position" BETWEEN 0 AND 4),
	CONSTRAINT "product_review_media_supported_type" CHECK ("originalpal"."product_review_media"."media_type" IN ('image/jpeg', 'image/png', 'image/webp', 'video/mp4')),
	CONSTRAINT "product_review_media_size" CHECK (octet_length("originalpal"."product_review_media"."bytes") BETWEEN 1 AND CASE WHEN "originalpal"."product_review_media"."media_type" = 'video/mp4' THEN 50000000 ELSE 5000000 END)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_review_media" ADD CONSTRAINT "product_review_media_review_id_product_reviews_id_fk" FOREIGN KEY ("review_id") REFERENCES "originalpal"."product_reviews"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "product_review_media_review_position_key" ON "originalpal"."product_review_media" USING btree ("review_id","position");