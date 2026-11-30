"use server";

import { sendContactMessage } from "@/lib/infrastructure/container";
import { parseContactForm } from "@/lib/presentation/http/content/contactForm";

export async function submitContact(
  _previous: string,
  form: FormData,
): Promise<string> {
  const input = parseContactForm(form);
  if (!input) return "invalid";
  return (await sendContactMessage(input)) ? "saved" : "limited";
}
