import { z } from "zod";
import { normalizeDigits } from "@/lib/domain/customer/phone";

const fields = z.object({
  id: z.union([z.uuid(), z.literal("")]),
  question: z.string().trim().min(1).max(200),
  answer: z.string().trim().min(1).max(3000),
  position: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^\d{1,10}$/))
    .transform(Number)
    .pipe(z.number().int().max(2147483647)),
});

export function parseFaqForm(form: FormData) {
  const parsed = fields.safeParse({
    id: form.get("id"),
    question: form.get("question"),
    answer: form.get("answer"),
    position: form.get("position"),
  });
  return parsed.success
    ? { ...parsed.data, published: form.get("published") === "on" }
    : null;
}
