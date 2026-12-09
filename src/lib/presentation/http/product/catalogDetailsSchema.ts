import { z } from "zod";

const text = (length: number) => z.string().trim().min(1).max(length);
const key = (length: number) =>
  text(length).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

function isImageUrl(value: string) {
  if (value.includes("\\") || /\s/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  return URL.canParse(value) && new URL(value).protocol === "https:";
}

export const catalogDetailsSchema = z
  .object({
    updatedAt: z.iso.datetime({ precision: 3 }),
    brandSlug: z.union([z.literal(""), key(80)]),
    gallery: z
      .array(
        z.object({
          url: text(2048).refine(isImageUrl),
          alt: text(300),
          title: z.string().trim().max(200).nullish(),
        }),
      )
      .max(16),
    specifications: z
      .array(
        z.object({
          key: key(80),
          label: text(120),
          value: text(300),
          filterable: z.boolean(),
        }),
      )
      .max(40),
    variants: z
      .array(
        z.object({
          id: z.uuid().optional(),
          sku: text(80),
          optionLabel: text(120),
          priceToman: z.number().int().safe().nonnegative(),
        }),
      )
      .max(50),
  })
  .refine(
    ({ variants, specifications, gallery }) =>
      new Set(variants.map(({ sku }) => sku)).size === variants.length &&
      new Set(specifications.map(({ key }) => key)).size ===
        specifications.length &&
      new Set(gallery.map(({ url }) => url)).size === gallery.length,
  );

export const catalogBrandSchema = z.object({
  slug: key(80),
  name: text(120),
  featuredPosition: z.number().int().min(0).max(10_000).nullable(),
});
