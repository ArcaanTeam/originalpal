"use client";

import { useActionState } from "react";
import type { NewsletterSignupState } from "@/lib/presentation/http/content/newsletterForm";

export default function StoreNewsletterForm({
  submit,
  translations: t,
}: {
  submit: (
    previous: NewsletterSignupState,
    form: FormData,
  ) => Promise<NewsletterSignupState>;
  translations: Record<
    | "title"
    | "email"
    | "consent"
    | "submit"
    | "pending"
    | "saved"
    | "invalid"
    | "failed",
    string
  >;
}) {
  const [state, action, pending] = useActionState(submit, "idle");

  return (
    <section
      aria-labelledby="store-newsletter-title"
      className="mx-auto max-w-[1280px] px-4 py-6 text-[#263630] sm:px-7 lg:px-10"
    >
      <div className="grid gap-4 rounded-2xl border border-[#dce9e1] bg-[#f2f7f3] p-4 sm:p-6">
        <h2 id="store-newsletter-title" className="text-lg font-black">
          {t.title}
        </h2>
        {state === "saved" ? (
          <p role="status" className="text-sm font-semibold">
            {t.saved}
          </p>
        ) : (
          <form action={action} className="max-w-xl">
            <fieldset disabled={pending} className="grid gap-3">
              <label className="grid gap-1 text-sm font-semibold">
                {t.email}
                <input
                  type="email"
                  name="email"
                  dir="ltr"
                  autoComplete="email"
                  maxLength={254}
                  required
                  className="min-h-11 rounded-xl border border-[#dce9e1] bg-white px-3 text-sm"
                />
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="consent" required />
                {t.consent}
              </label>
              {(state === "invalid" || state === "failed") && (
                <p role="alert" className="text-sm text-red-800">
                  {t[state]}
                </p>
              )}
              <button
                type="submit"
                className="min-h-11 justify-self-start rounded-xl bg-[#087e68] px-4 text-sm font-semibold text-white disabled:opacity-60"
              >
                {pending ? t.pending : t.submit}
              </button>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  );
}
