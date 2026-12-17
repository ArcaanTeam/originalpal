import type { ReactNode } from "react";
import { ArrowRight, Search } from "lucide-react";
import Link from "./StoreLink";
import StoreProductCards, {
  type StoreProductCardView,
} from "./StoreProductCards";
import StoreSearchInput from "./StoreSearchInput";

interface StoreCatalogUIProps {
  title: string;
  query: string;
  resultCount?: string;
  desktopSidebar?: boolean;
  categoryBanner?: boolean;
  searchAction?: string;
  categorySlug?: string;
  dealCategory?: string;
  introduction?: string;
  bannerAside?: ReactNode;
  categoryLinks?: {
    label: string;
    items: { label: string; href: string; selected: boolean }[];
  };
  controls?: ReactNode;
  mobileControls?: ReactNode;
  pagination?: { current: string; previous?: string; next?: string };
  products: StoreProductCardView[];
  emptyMessage: string;
  emptyContent?: ReactNode;
  translations: Record<
    | "backToStore"
    | "search"
    | "searchSuggestions"
    | "viewProduct"
    | "resultsPagination"
    | "previousResultsPage"
    | "nextResultsPage",
    string
  >;
}

export default function StoreCatalogUI({
  title,
  query,
  resultCount,
  desktopSidebar = false,
  categoryBanner = false,
  searchAction = "/store/search",
  categorySlug,
  dealCategory,
  introduction,
  bannerAside,
  categoryLinks,
  controls,
  mobileControls,
  pagination,
  products,
  emptyMessage,
  emptyContent,
  translations: t,
}: StoreCatalogUIProps) {
  const search = (
    <form
      action={searchAction}
      role="search"
      aria-label={introduction ? title : undefined}
      className="flex w-full flex-wrap gap-2"
    >
      {dealCategory && (
        <input type="hidden" name="category" value={dealCategory} />
      )}
      <StoreSearchInput
        key={query}
        categorySlug={categorySlug}
        label={t.search}
        suggestionsLabel={t.searchSuggestions}
        initial={query}
        containerClassName="relative min-w-0 grow"
        className="min-h-11 w-full rounded-xl border border-[#dce9e1] bg-white px-3 text-sm"
      />
      <button
        type="submit"
        aria-label={t.search}
        className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#087e68] text-white"
      >
        <Search aria-hidden="true" size={18} />
      </button>
      {controls}
    </form>
  );
  return (
    <main
      id="store-content"
      tabIndex={-1}
      className="min-h-screen scroll-mt-32 bg-[#fbfbf9] px-4 py-4 text-[#263630] sm:py-8"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/store"
          className={`min-h-11 items-center gap-2 text-sm font-semibold text-[#087e68] ${introduction ? "hidden sm:inline-flex" : "inline-flex"}`}
        >
          <ArrowRight aria-hidden="true" size={16} /> {t.backToStore}
        </Link>
        <header className="flex flex-wrap items-center justify-between gap-4">
          {introduction || categoryBanner ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-5 rounded-2xl bg-[#191e29] p-5 text-white sm:p-8">
              <div>
                <h1 className="text-2xl font-black">{title}</h1>
                {introduction && (
                  <p className="mt-2 text-sm text-[#e2e8ed]">{introduction}</p>
                )}
              </div>
              {bannerAside}
            </div>
          ) : (
            <h1 className="text-2xl font-black">{title}</h1>
          )}
          {categoryLinks && (
            <nav
              aria-label={categoryLinks.label}
              className="w-full min-w-0 overflow-x-auto py-1"
            >
              <ul className="flex gap-2">
                {categoryLinks.items.map(({ label, href, selected }) => (
                  <li key={href} className="shrink-0">
                    <Link
                      href={href}
                      aria-current={selected ? "page" : undefined}
                      className="inline-flex min-h-11 items-center rounded-full border border-[#dce9e1] bg-white px-4 text-sm font-semibold text-[#145b4e] aria-[current=page]:bg-[#145b4e] aria-[current=page]:text-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {!desktopSidebar && search}
          {!desktopSidebar && mobileControls}
        </header>
        <div
          className={
            desktopSidebar
              ? "grid gap-5 md:grid-cols-[15rem_minmax(0,1fr)]"
              : undefined
          }
        >
          {desktopSidebar && (
            <aside className="min-w-0 space-y-3 md:self-start md:rounded-xl md:border md:border-[#eeece7] md:bg-white md:p-4">
              {search}
              {mobileControls}
            </aside>
          )}
          <div className="min-w-0 space-y-4">
            {resultCount && (
              <p className="text-sm font-semibold text-[#56625d]">
                {resultCount}
              </p>
            )}
            {products.length > 0 ? (
              <StoreProductCards
                prioritizeFirst
                products={products}
                translations={t}
              />
            ) : (
              (emptyContent ?? (
                <p className="rounded-2xl border border-dashed border-[#dce9e1] bg-white p-10 text-center text-sm">
                  {emptyMessage}
                </p>
              ))
            )}
            {pagination && (
              <nav
                aria-label={t.resultsPagination}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm"
              >
                <div>
                  {pagination.previous && (
                    <Link
                      rel="prev"
                      href={pagination.previous}
                      className="inline-flex min-h-11 items-center rounded-xl border border-[#dce9e1] bg-white px-3 font-semibold text-[#087e68]"
                    >
                      {t.previousResultsPage}
                    </Link>
                  )}
                </div>
                <span aria-current="page" className="text-center">
                  {pagination.current}
                </span>
                <div className="justify-self-end">
                  {pagination.next && (
                    <Link
                      rel="next"
                      href={pagination.next}
                      className="inline-flex min-h-11 items-center rounded-xl border border-[#dce9e1] bg-white px-3 font-semibold text-[#087e68]"
                    >
                      {t.nextResultsPage}
                    </Link>
                  )}
                </div>
              </nav>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
