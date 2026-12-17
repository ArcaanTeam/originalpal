import { randomUUID } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type {
  CatalogBrand,
  CatalogProductDetails,
  ProductCatalogDetailsRepository,
} from "@/lib/application/port/productCatalogDetails";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  brands,
  productBrands,
  productGalleryImages,
  products,
  productSpecifications,
  productVariants,
  stockItems,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export const productCatalogDetailsRepository: ProductCatalogDetailsRepository =
  {
    async read(id) {
      return getDb().transaction(
        async (db) => {
          const [product] = await db
            .select({
              name: products.name,
              slug: products.slug,
              updatedAt: products.catalogUpdatedAt,
            })
            .from(products)
            .where(eq(products.id, id));
          if (!product) return null;
          const [[brand], gallery, specifications, variants] =
            await Promise.all([
              db
                .select({ slug: productBrands.brandSlug })
                .from(productBrands)
                .where(eq(productBrands.productId, id)),
              db
                .select({
                  url: productGalleryImages.url,
                  alt: productGalleryImages.alt,
                  title: productGalleryImages.title,
                })
                .from(productGalleryImages)
                .where(eq(productGalleryImages.productId, id))
                .orderBy(asc(productGalleryImages.position)),
              db
                .select({
                  key: productSpecifications.key,
                  label: productSpecifications.label,
                  value: productSpecifications.value,
                  filterable: productSpecifications.filterable,
                })
                .from(productSpecifications)
                .where(eq(productSpecifications.productId, id))
                .orderBy(asc(productSpecifications.position)),
              db
                .select({
                  id: productVariants.id,
                  sku: productVariants.sku,
                  optionLabel: productVariants.optionLabel,
                  priceToman: productVariants.priceToman,
                  available: sql<number>`coalesce(${stockItems.onHand} - ${stockItems.reserved}, 0)`,
                })
                .from(productVariants)
                .leftJoin(
                  stockItems,
                  eq(stockItems.variantId, productVariants.id),
                )
                .where(
                  and(
                    eq(productVariants.productId, id),
                    eq(productVariants.isDefault, false),
                  ),
                )
                .orderBy(asc(productVariants.sku)),
            ]);
          return {
            name: product.name,
            slug: product.slug,
            details: {
              updatedAt: product.updatedAt.toISOString(),
              brandSlug: brand?.slug ?? "",
              gallery,
              specifications,
              variants: variants.map((variant) => ({
                ...variant,
                optionLabel: variant.optionLabel ?? variant.sku,
              })),
            },
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
    },

    async save(id: string, details: CatalogProductDetails) {
      return getDb().transaction(async (db) => {
        const [product] = await db
          .select({ slug: products.slug, updatedAt: products.catalogUpdatedAt })
          .from(products)
          .where(eq(products.id, id))
          .for("update");
        if (!product) throw notFound("product_not_found", "product not found");
        if (product.updatedAt.toISOString() !== details.updatedAt)
          throw conflict(
            "product_updated",
            "product changed since it was opened",
          );

        const saved = await db
          .select({ id: productVariants.id })
          .from(productVariants)
          .where(
            and(
              eq(productVariants.productId, id),
              eq(productVariants.isDefault, false),
            ),
          )
          .orderBy(asc(productVariants.id));
        const submitted = details.variants
          .flatMap((variant) => (variant.id ? [variant.id] : []))
          .sort();
        if (
          saved.length !== submitted.length ||
          saved.some(({ id }, index) => id !== submitted[index])
        )
          throw conflict(
            "product_variant_mismatch",
            "existing product options must be retained",
          );

        if (details.brandSlug) {
          await db
            .insert(productBrands)
            .values({ productId: id, brandSlug: details.brandSlug })
            .onConflictDoUpdate({
              target: productBrands.productId,
              set: { brandSlug: details.brandSlug },
            });
        } else {
          await db.delete(productBrands).where(eq(productBrands.productId, id));
        }

        await db
          .delete(productGalleryImages)
          .where(eq(productGalleryImages.productId, id));
        if (details.gallery.length)
          await db.insert(productGalleryImages).values(
            details.gallery.map((image, position) => ({
              ...image,
              productId: id,
              position,
            })),
          );
        await db
          .delete(productSpecifications)
          .where(eq(productSpecifications.productId, id));
        if (details.specifications.length)
          await db.insert(productSpecifications).values(
            details.specifications.map((spec, position) => ({
              ...spec,
              productId: id,
              position,
            })),
          );

        for (const { id: variantId, ...variant } of details.variants) {
          if (variantId) {
            await db
              .update(productVariants)
              .set({ ...variant, updatedAt: new Date() })
              .where(
                and(
                  eq(productVariants.id, variantId),
                  eq(productVariants.productId, id),
                ),
              );
          } else {
            const newId = randomUUID();
            await db
              .insert(productVariants)
              .values({ ...variant, id: newId, productId: id });
            await db.insert(stockItems).values({ variantId: newId });
          }
        }

        const updatedAt = new Date(
          Math.max(Date.now(), product.updatedAt.getTime() + 1),
        );
        await db
          .update(products)
          .set({ catalogUpdatedAt: updatedAt })
          .where(eq(products.id, id));
        return product.slug;
      });
    },

    listAttributes() {
      return getDb()
        .select({
          key: productSpecifications.key,
          label: productSpecifications.label,
          value: productSpecifications.value,
          filterable: productSpecifications.filterable,
          productId: products.id,
          name: products.name,
        })
        .from(productSpecifications)
        .innerJoin(products, eq(productSpecifications.productId, products.id))
        .orderBy(
          asc(productSpecifications.key),
          asc(products.name),
          asc(products.id),
        );
    },

    listBrands() {
      return getDb().select().from(brands).orderBy(asc(brands.name));
    },

    async deleteBrand(slug: string) {
      return getDb().transaction(async (db) => {
        const [brand] = await db
          .select({ slug: brands.slug })
          .from(brands)
          .where(eq(brands.slug, slug))
          .for("update");
        if (!brand) throw notFound("brand_not_found", "brand not found");
        const assigned = await db
          .select({ number: products.displayId })
          .from(productBrands)
          .innerJoin(products, eq(products.id, productBrands.productId))
          .where(eq(productBrands.brandSlug, slug))
          .orderBy(asc(products.displayId));
        if (assigned.length) return assigned.map((row) => row.number);
        await db.delete(brands).where(eq(brands.slug, slug));
        return [];
      });
    },

    async saveBrand(brand: CatalogBrand) {
      await getDb()
        .insert(brands)
        .values(brand)
        .onConflictDoUpdate({
          target: brands.slug,
          set: { name: brand.name, featuredPosition: brand.featuredPosition },
        });
    },
  };
