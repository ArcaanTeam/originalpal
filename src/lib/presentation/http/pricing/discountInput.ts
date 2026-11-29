import { z } from "zod";
import { normalizeDigits } from "@/lib/domain/customer/phone";

export const positiveTomanInput = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^[0-9]{1,16}$/))
  .transform(Number)
  .pipe(z.number().int().positive());

export const utcDatetimeInput = z
  .union([
    z.literal(""),
    z.iso
      .datetime({ local: true, precision: -1 })
      .refine((value) => !value.endsWith("Z")),
  ])
  .transform((value) => (value ? new Date(`${value}Z`) : null));

export const discountInput = z
  .object({
    mode: z.enum(["fixed", "percent"]),
    value: positiveTomanInput,
    maxDiscountToman: z.union([
      z.literal("").transform(() => null),
      positiveTomanInput,
    ]),
    startsAt: utcDatetimeInput,
    endsAt: utcDatetimeInput,
  })
  .refine(({ mode, value }) => mode !== "percent" || value <= 100)
  .refine(({ startsAt, endsAt }) => !startsAt || !endsAt || startsAt < endsAt);
