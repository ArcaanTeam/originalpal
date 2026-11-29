import { z } from "zod";
import { normalizeDigits } from "@/lib/domain/customer/phone";
import { positiveTomanInput, utcDatetimeInput } from "./discountInput";

const blank = z.literal("").transform(() => null);
const optionalAmount = z.union([blank, positiveTomanInput]);
const limit = z.union([
  blank,
  z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^[0-9]{1,10}$/))
    .transform(Number)
    .pipe(z.number().int().min(1).max(2147483647)),
]);
const scope = z
  .array(z.uuid())
  .max(100)
  .transform((ids) => [...new Set(ids)]);

export const couponInput = z
  .object({
    label: z.string().trim().min(1).max(120),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .pipe(z.union([blank, z.string().regex(/^[A-Z0-9][A-Z0-9_-]{0,79}$/)])),
    applyMode: z.enum(["code", "automatic"]),
    type: z.enum(["fixed", "percent", "free_shipping"]),
    value: z.union([z.literal("").transform(() => 0), positiveTomanInput]),
    minOrderToman: z.union([
      z.literal("").transform(() => 0),
      z.literal("0").transform(() => 0),
      positiveTomanInput,
    ]),
    maxDiscountToman: optionalAmount,
    totalLimit: limit,
    customerLimit: limit,
    startsAt: utcDatetimeInput,
    endsAt: utcDatetimeInput,
    productIds: scope,
    categoryIds: scope,
  })
  .refine(
    ({ code, applyMode }) => (code === null) === (applyMode === "automatic"),
  )
  .refine(({ type, value }) =>
    type === "free_shipping"
      ? value === 0
      : value > 0 && (type !== "percent" || value <= 100),
  )
  .refine(({ startsAt, endsAt }) => !startsAt || !endsAt || startsAt < endsAt);
