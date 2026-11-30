import { z } from "zod";
import { shippingAddressSchema } from "./shippingAddressSchema";

const addressWithLabel = shippingAddressSchema.extend({
  label: z.string().trim().min(1).max(80),
});

export type SaveCheckoutAddressResult =
  "saved" | "invalid" | "signIn" | "limited" | "failed";

export function parseCheckoutAddress(form: FormData) {
  const parsed = addressWithLabel.safeParse(Object.fromEntries(form));
  if (!parsed.success) return null;
  const { label, ...address } = parsed.data;
  return { label, address };
}
