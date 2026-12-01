import Link from "next/link";
import { Suspense } from "react";
import { TriangleAlert } from "lucide-react";
import StoreBrowseTabs from "./StoreBrowseTabs";
import StoreRecoveryFooter from "./StoreRecoveryFooter";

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
    <>
      <main
        id="store-content"
        className="mx-auto w-full max-w-[1280px] px-4 py-4 sm:px-7 lg:px-10"
      >
        <section
          aria-labelledby="store-error-title"
          className="space-y-4 rounded-xl border border-[#e4e0d9] bg-white p-6 text-center md:p-12"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mx-auto size-24 rounded-full bg-[#e1efee] p-7 text-[#0f6469] md:size-28 md:p-8"
          />
          <h1 id="store-error-title" className="text-2xl font-black">
            {translations.errorTitle}
          </h1>
          <p className="mx-auto max-w-lg text-sm leading-7 text-muted-foreground">
            {translations.errorDescription}
          </p>
          <div className="mx-auto flex max-w-sm flex-col justify-center gap-2 sm:max-w-none sm:flex-row">
            <button
              type="button"
              onClick={retry}
              className="min-h-12 rounded-lg bg-[#0f6469] px-5 font-semibold text-white hover:bg-[#10575c]"
            >
              {translations.retry}
            </button>
            <Link
              href="/store"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#a5a9a7] px-5 font-semibold hover:bg-[#edf6f1]"
            >
              {translations.backToStore}
            </Link>
          </div>
          <Link
            href="/store/contact"
            className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-brand underline underline-offset-4"
          >
            {translations.errorSupport}
          </Link>
        </section>
        <p className="py-6 text-center text-xs text-muted-foreground">
          کد خطا: ۵۰۰
        </p>
      </main>
      <div className="hidden sm:block">
        <StoreRecoveryFooter />
      </div>
      <Suspense fallback={null}>
        <StoreBrowseTabs recovery />
      </Suspense>
    </>
  );
}
