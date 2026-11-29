import { z } from "zod";
import { PRODUCT_STATUSES } from "@/lib/domain/entity/product";

export const CreateProductSchema = z.object({
  sku: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(160),
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(20_000).default(""),
  image: z
    .object({
      url: z.string().trim().min(1).max(2048),
      alt: z.string().trim().min(1).max(300),
    })
    .nullable()
    .optional(),
  price_toman: z.number().int().safe().nonnegative(),
  status: z.enum(PRODUCT_STATUSES).default("Draft"),
});

export const AdminProductIdSchema = z.uuid();

export const UpdateProductSchema = CreateProductSchema.extend({
  status: z.enum(PRODUCT_STATUSES),
  expected_updated_at: z.iso.datetime({ precision: 3 }),
});
