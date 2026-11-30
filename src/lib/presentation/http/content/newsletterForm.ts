import { z } from "zod";

const formSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email())
    .transform((email) => email.toLowerCase()),
  consent: z.literal("on"),
});

export function parseNewsletterForm(form: FormData): string | null {
  const parsed = formSchema.safeParse({
    email: form.get("email"),
    consent: form.get("consent"),
  });
  return parsed.success ? parsed.data.email : null;
}

export type NewsletterSignupState = "idle" | "saved" | "invalid" | "failed";
