import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import StoreProductCards, {
  type StoreProductCardView,
} from "./StoreProductCards";

interface StoreCatalogUIProps {
  title: string;
  query: string;
  products: StoreProductCardView[];
  emptyMessage: string;
  translations: Record<"backToStore" | "search" | "viewProduct", string>;
}

export default function StoreCatalogUI({
  title,
  query,
  products,
  emptyMessage,
  translations: t,
}: StoreCatalogUIProps) {
  return (
    <main className="min-h-screen bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087e68]"
        >
          <ArrowRight aria-hidden="true" size={16} /> {t.backToStore}
        </Link>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-black">{title}</h1>
          <form
            action="/store/search"
            role="search"
            className="flex w-full gap-2 sm:w-auto"
          >
            <input
              type="search"
              name="q"
              aria-label={t.search}
              placeholder={t.search}
              defaultValue={query}
              maxLength={120}
              className="min-h-11 min-w-0 grow rounded-xl border border-[#dce9e1] bg-white px-3 text-sm"
            />
            <button
              type="submit"
              aria-label={t.search}
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#087e68] text-white"
            >
              <Search aria-hidden="true" size={18} />
            </button>
          </form>
        </header>
        {products.length > 0 ? (
          <StoreProductCards products={products} translations={t} />
        ) : (
          <p className="rounded-2xl border border-dashed border-[#dce9e1] bg-white p-10 text-center text-sm">
            {emptyMessage}
          </p>
        )}
      </div>
    </main>
  );
}
