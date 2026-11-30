import Link from "next/link";
import { Heart, Search, ShoppingBag, UserRound } from "lucide-react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCartLink from "@/lib/presentation/ui/features/cart/StoreCartLink";
import StoreHomeOnly from "./StoreHomeOnly";
import StoreMobileMenu from "./StoreMobileMenu";
import StoreSearchInput from "./StoreSearchInput";

const dictionary = getDictionary();
const labels = dictionary.store;

export default function StoreHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#eeece7] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 sm:gap-5 sm:px-7 lg:px-10">
        <StoreMobileMenu
          label="منو"
          links={[
            { href: "/store/categories", label: "دسته‌بندی‌ها" },
            { href: "/store/products", label: labels.catalogTitle },
            { href: "/store/deals", label: labels.deals },
            {
              href: "/store/account/wishlist",
              label: "علاقه‌مندی‌ها",
            },
            {
              href: "/store/products?sort=best-selling",
              label: labels.bestSellers,
            },
          ]}
        />
        <Link
          href="/store"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="اورجینال پل، صفحه اصلی"
        >
          <span className="grid size-10 place-items-center rounded-[14px] bg-[#087e68] text-white shadow-sm">
            <ShoppingBag size={21} strokeWidth={2.2} />
          </span>
          <span className="text-[19px] font-black tracking-tight text-[#172a25]">
            اورجینال<span className="text-[#087e68]">‌پل</span>
          </span>
        </Link>
        <StoreHomeOnly>
          <form
            action="/store/search"
            className="relative hidden max-w-[520px] flex-1 md:block"
          >
            <Search
              size={18}
              aria-hidden
              className="pointer-events-none absolute start-4 top-1/2 z-10 -translate-y-1/2 text-[#929a96]"
            />
            <StoreSearchInput
              label={labels.search}
              suggestionsLabel={labels.searchSuggestions}
              placeholder="جست‌وجوی محصول، برند یا دسته‌بندی..."
              className="h-11 w-full rounded-xl border border-[#eeece7] bg-[#f8f8f6] ps-12 pe-4 text-sm text-[#25352f] transition outline-none placeholder:text-[#9ba19e] focus:border-[#9bc9bd] focus:bg-white focus:ring-4 focus:ring-[#087e68]/[0.07]"
            />
          </form>
        </StoreHomeOnly>
        <nav className="ms-auto hidden items-center gap-6 text-[13px] font-semibold text-[#56625d] lg:flex">
          <Link
            href="/store/categories"
            className="transition hover:text-[#087e68]"
          >
            دسته‌بندی‌ها
          </Link>
          <Link
            href="/store/products"
            className="transition hover:text-[#087e68]"
          >
            {labels.catalogTitle}
          </Link>
          <Link href="/store/deals" className="transition hover:text-[#087e68]">
            {labels.deals}
          </Link>
          <Link
            href="/store/products?sort=best-selling"
            className="transition hover:text-[#087e68]"
          >
            {labels.bestSellers}
          </Link>
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-2 lg:ms-0">
          <Link
            href="/store/account/wishlist"
            aria-label="علاقه‌مندی‌ها"
            className="hidden size-10 place-items-center rounded-xl text-[#56625d] hover:bg-[#f5f6f3] sm:grid"
          >
            <Heart size={19} aria-hidden />
          </Link>
          <Link
            href="/store/account/profile"
            aria-label={dictionary.customer.account}
            className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-xl border border-[#e6e9e5] px-2 text-[13px] font-bold text-[#34433d] transition hover:border-[#087e68] hover:text-[#087e68] sm:px-4"
          >
            <UserRound size={17} aria-hidden />
            <span className="hidden sm:inline">
              {dictionary.customer.account}
            </span>
          </Link>
          <StoreCartLink />
        </div>
      </div>
      <StoreHomeOnly>
        <form action="/store/search" className="relative mx-4 mb-3 md:hidden">
          <Search
            size={17}
            aria-hidden
            className="pointer-events-none absolute start-3.5 top-1/2 z-10 -translate-y-1/2 text-[#929a96]"
          />
          <StoreSearchInput
            label={labels.search}
            suggestionsLabel={labels.searchSuggestions}
            placeholder="جست‌وجوی محصولات..."
            className="h-10 w-full rounded-xl border border-[#eeece7] bg-[#f8f8f6] ps-10 pe-3 text-sm outline-none placeholder:text-[#9ba19e] focus:border-[#9bc9bd]"
          />
        </form>
      </StoreHomeOnly>
    </header>
  );
}
