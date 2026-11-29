CREATE TABLE "originalpal"."product_variants" (
	"id" uuid PRIMARY KEY NOT NULL,
	"product_id" uuid NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"sku" varchar(80) NOT NULL,
	"price_toman" bigint NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "product_variants_default_identity" CHECK ("originalpal"."product_variants"."is_default" = ("originalpal"."product_variants"."id" = "originalpal"."product_variants"."product_id")),
	CONSTRAINT "product_variants_price_toman_nonnegative" CHECK ("originalpal"."product_variants"."price_toman" >= 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_variants" ADD CONSTRAINT "product_variants_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "product_variants_sku_key" ON "originalpal"."product_variants" USING btree ("sku");--> statement-breakpoint
CREATE INDEX "product_variants_product_id_idx" ON "originalpal"."product_variants" USING btree ("product_id");--> statement-breakpoint

-- Keep SKU and price compatible with product writers deployed before variants.
CREATE FUNCTION "originalpal"."sync_default_product_variant"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO "originalpal"."product_variants" AS variant
    ("id", "product_id", "is_default", "sku", "price_toman", "created_at", "updated_at")
  VALUES
    (NEW.id, NEW.id, true, NEW.sku, NEW.price_toman, NEW.created_at, NEW.updated_at)
  ON CONFLICT ("id") DO UPDATE
    SET "sku" = EXCLUDED.sku,
        "price_toman" = EXCLUDED.price_toman,
        "updated_at" = EXCLUDED.updated_at
    WHERE (variant.sku, variant.price_toman) IS DISTINCT FROM
          (EXCLUDED.sku, EXCLUDED.price_toman);
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "products_sync_default_variant"
AFTER INSERT OR UPDATE OF "sku", "price_toman" ON "originalpal"."products"
FOR EACH ROW EXECUTE FUNCTION "originalpal"."sync_default_product_variant"();
--> statement-breakpoint
INSERT INTO "originalpal"."product_variants"
  ("id", "product_id", "is_default", "sku", "price_toman", "created_at", "updated_at")
SELECT "id", "id", true, "sku", "price_toman", "created_at", "updated_at"
FROM "originalpal"."products";
