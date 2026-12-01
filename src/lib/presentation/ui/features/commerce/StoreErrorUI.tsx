import Link from "next/link";
import { CircleAlert } from "lucide-react";

export default function StoreErrorUI({
  retry,
  translations,
}: {
  retry: () => void;
  translations: {
    errorTitle: string;
    errorDescription: string;
    errorSupport: string;
    retry: string;
    backToStore: string;
  };
}) {
  return (
    <main className="grid min-h-[65svh] place-items-center bg-background px-4 py-10 md:py-16">
      <section
        aria-labelledby="store-error-title"
        className="w-full max-w-xl space-y-5 rounded-2xl border border-[#eeece7] bg-white p-5 text-center md:p-10"
      >
        <CircleAlert
          aria-hidden="true"
          className="mx-auto size-12 rounded-xl bg-[#fff4dd] p-3 text-[#925600]"
        />
        <h1 id="store-error-title" className="text-2xl font-black">
          {translations.errorTitle}
        </h1>
        <p className="text-muted-foreground">{translations.errorDescription}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="min-h-11 rounded-xl bg-[#087e68] px-4 font-semibold text-white"
          >
            {translations.retry}
          </button>
          <Link
            href="/store"
            className="inline-flex min-h-11 items-center px-3 font-semibold text-brand underline underline-offset-4"
          >
            {translations.backToStore}
          </Link>
          <Link
            href="/store/contact"
            className="inline-flex min-h-11 items-center px-3 font-semibold text-brand underline underline-offset-4"
          >
            {translations.errorSupport}
          </Link>
        </div>
      </section>
    </main>
  );
}
