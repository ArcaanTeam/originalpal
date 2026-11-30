"use server";

import { saveNewsletterSubscriber } from "@/lib/infrastructure/persistence/content/newsletterSubscribers";
import {
  parseNewsletterForm,
  type NewsletterSignupState,
} from "@/lib/presentation/http/content/newsletterForm";

export async function submitNewsletter(
  _previous: NewsletterSignupState,
  form: FormData,
): Promise<NewsletterSignupState> {
  const email = parseNewsletterForm(form);
  if (!email) return "invalid";
  try {
    await saveNewsletterSubscriber(email);
    return "saved";
  } catch {
    return "failed";
  }
}
