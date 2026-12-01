import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreBrowseTabs from "./StoreBrowseTabs";
import StoreRecoveryFooter from "./StoreRecoveryFooter";
import StoreRecoveryRecommendations from "./StoreRecoveryRecommendations";

export default function StoreNotFoundPage() {
  const {
    notFoundTitle,
    notFoundDescription,
    notFoundSearch,
    notFoundDeals,
    notFoundCategories,
    backToStore,
  } = getDictionary().store;

  return (
    <>
      <main
        id="store-content"
        className="mx-auto w-full max-w-[1280px] px-4 pt-8 pb-10 sm:px-7 md:pt-14 md:pb-16 lg:px-10"
      >
        <section
          aria-labelledby="store-not-found-title"
          className="mx-auto max-w-xl space-y-5 text-center md:space-y-6"
        >
          <Search
            aria-hidden="true"
            className="mx-auto size-24 rounded-full bg-[#e1efee] p-8 text-[#0f6469] md:size-36 md:p-11"
          />
          <span
            aria-hidden="true"
            className="block text-5xl font-black text-[#0f6469] md:text-7xl"
          >
            ۴۰۴
          </span>
          <h1
            id="store-not-found-title"
            className="text-xl font-black md:text-3xl"
          >
            {notFoundTitle}
          </h1>
          <p className="text-sm leading-7 text-muted-foreground md:text-base">
            {notFoundDescription}
          </p>
          <form
            action="/store/search"
            method="get"
            className="mx-auto flex max-w-lg"
          >
            <input
              type="search"
              name="q"
              aria-label={notFoundSearch}
              placeholder={notFoundSearch}
              required
              maxLength={120}
              className="min-h-11 min-w-0 flex-1 rounded-s-lg border border-[#a5a9a7] bg-white px-3 text-sm"
            />
            <button
              type="submit"
              aria-label={notFoundSearch}
              className="grid min-h-11 min-w-11 place-items-center rounded-e-lg bg-[#f7bb45] text-[#222831]"
            >
              <Search size={18} aria-hidden="true" />
            </button>
          </form>
          <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
            <Link
              href="/store"
              className="inline-flex min-h-12 items-center rounded-lg bg-[#0f6469] px-5 font-semibold text-white hover:bg-[#10575c]"
            >
              {backToStore}
            </Link>
            <Link
              href="/store/deals"
              className="inline-flex min-h-12 items-center rounded-lg border border-[#a5a9a7] bg-white px-5 font-semibold hover:bg-[#edf6f1]"
            >
              {notFoundDeals}
            </Link>
          </div>
          <nav
            aria-label={notFoundCategories}
            className="flex flex-wrap justify-center gap-2"
          >
            {[
              ["/store/categories", notFoundCategories],
              ["/store/category/digital", "کالای دیجیتال"],
              ["/store/category/home", "خانه و آشپزخانه"],
              ["/store/category/travel", "سفر و فضای باز"],
              ["/store/magazine", "مجله"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="inline-flex min-h-11 items-center rounded-full border border-[#a5a9a7] bg-white px-4 text-sm hover:bg-[#edf6f1]"
              >
                {label}
              </Link>
            ))}
          </nav>
        </section>
        <Suspense fallback={null}>
          <StoreRecoveryRecommendations />
        </Suspense>
      </main>
      <StoreRecoveryFooter />
      <Suspense fallback={null}>
        <StoreBrowseTabs recovery />
      </Suspense>
    </>
  );
}
