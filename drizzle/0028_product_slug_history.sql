CREATE TABLE "originalpal"."product_slugs" (
	"slug" varchar(160) PRIMARY KEY NOT NULL,
	"product_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_slugs" ADD CONSTRAINT "product_slugs_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_slugs_product_idx" ON "originalpal"."product_slugs" USING btree ("product_id");
--> statement-breakpoint
INSERT INTO "originalpal"."product_slugs" ("slug", "product_id")
SELECT "slug", "id" FROM "originalpal"."products";
--> statement-breakpoint
CREATE FUNCTION "originalpal"."register_product_slug"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.slug = OLD.slug THEN
    RETURN NEW;
  END IF;

  INSERT INTO "originalpal"."product_slugs" ("slug", "product_id")
  VALUES (NEW.slug, NEW.id);
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "products_register_slug"
AFTER INSERT OR UPDATE OF "slug" ON "originalpal"."products"
FOR EACH ROW EXECUTE FUNCTION "originalpal"."register_product_slug"();
