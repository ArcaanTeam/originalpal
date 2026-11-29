import { z } from "zod";
import { normalizeDigits } from "@/lib/domain/customer/phone";

export const shippingAddressSchema = z.object({
  recipient: z.string().trim().min(1).max(120),
  mobile: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^09[0-9]{9}$/)),
  province: z.string().trim().min(1).max(80),
  city: z.string().trim().min(1).max(80),
  addressLine: z.string().trim().min(1).max(500),
  postalCode: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^[0-9]{10}$/)),
});
