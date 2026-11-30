import Link from "next/link";

export default function StoreErrorUI({
  retry,
  translations,
}: {
  retry: () => void;
  translations: {
    errorTitle: string;
    errorDescription: string;
    retry: string;
    backToStore: string;
  };
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-background p-6">
      <section
        aria-labelledby="store-error-title"
        className="w-full max-w-lg space-y-4 rounded-2xl border bg-card p-6 text-center md:p-10"
      >
        <h1 id="store-error-title" className="text-2xl font-bold">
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
        </div>
      </section>
    </main>
  );
}
