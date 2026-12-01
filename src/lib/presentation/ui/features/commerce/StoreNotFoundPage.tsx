import Link from "next/link";
import { Search } from "lucide-react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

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
    <main className="grid min-h-[65svh] place-items-center bg-background px-4 py-10 md:py-16">
      <section
        aria-labelledby="store-not-found-title"
        className="w-full max-w-xl space-y-5 rounded-2xl border border-[#eeece7] bg-white p-5 text-center md:p-10"
      >
        <span
          aria-hidden="true"
          className="block text-5xl font-black text-[#087e68]"
        >
          ۴۰۴
        </span>
        <h1 id="store-not-found-title" className="text-2xl font-black">
          {notFoundTitle}
        </h1>
        <p className="text-muted-foreground">{notFoundDescription}</p>
        <form
          action="/store/search"
          method="get"
          className="mx-auto flex max-w-sm gap-2"
        >
          <input
            type="search"
            name="q"
            aria-label={notFoundSearch}
            placeholder={notFoundSearch}
            required
            maxLength={120}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#dce9e1] px-3 text-sm"
          />
          <button
            type="submit"
            aria-label={notFoundSearch}
            className="grid min-h-11 min-w-11 place-items-center rounded-xl bg-[#087e68] text-white"
          >
            <Search size={18} aria-hidden="true" />
          </button>
        </form>
        <div className="flex flex-wrap justify-center gap-x-4">
          <Link
            href="/store"
            className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
          >
            {backToStore}
          </Link>
          <Link
            href="/store/deals"
            className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
          >
            {notFoundDeals}
          </Link>
          <Link
            href="/store/categories"
            className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
          >
            {notFoundCategories}
          </Link>
        </div>
      </section>
    </main>
  );
}
