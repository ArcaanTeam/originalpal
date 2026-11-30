import { z } from "zod";
import type { ContactMessageInput } from "@/lib/application/port/contact";

const fields = z.object({
  name: z.string().trim().min(1).max(100),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email())
    .transform((email) => email.toLowerCase()),
  subject: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(3000),
});

export function parseContactForm(form: FormData): ContactMessageInput | null {
  return (
    fields.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      subject: form.get("subject"),
      message: form.get("message"),
    }).data ?? null
  );
}
