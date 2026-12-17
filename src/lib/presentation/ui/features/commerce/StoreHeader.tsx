import { Heart, Search, ShoppingBag, UserRound } from "lucide-react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCartLink from "@/lib/presentation/ui/features/cart/StoreCartLink";
import StoreHomeOnly from "./StoreHomeOnly";
import Link from "./StoreLink";
import StoreMobileMenu from "./StoreMobileMenu";
import StoreSearchInput from "./StoreSearchInput";

const dictionary = getDictionary();
const labels = dictionary.store;

export default function StoreHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#12565b] bg-[#0f6469] text-white">
      <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 sm:gap-5 sm:px-7 lg:px-10">
        <StoreMobileMenu
          label="منو"
          links={[
            { href: "/store/categories", label: "دسته‌بندی‌ها" },
            { href: "/store/products", label: labels.catalogTitle },
            { href: "/store/deals", label: labels.deals },
            { href: "/store/magazine", label: "مجله اورجینال‌پل" },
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
          <span className="grid size-10 place-items-center rounded-[14px] bg-white/10 text-[#f7bb45]">
            <ShoppingBag size={21} strokeWidth={2.2} />
          </span>
          <span className="text-[19px] font-black tracking-tight text-white">
            اورجینال<span className="text-white">‌پل</span>
          </span>
        </Link>
        <StoreHomeOnly includePublicPages>
          <form
            action="/store/search"
            role="search"
            aria-label="جست‌وجو در فروشگاه"
            className="relative hidden max-w-[620px] flex-1 md:flex"
          >
            <StoreSearchInput
              label={labels.search}
              suggestionsLabel={labels.searchSuggestions}
              placeholder="جست‌وجوی محصول، برند یا دسته‌بندی..."
              containerClassName="relative min-w-0 flex-1"
              className="h-11 w-full rounded-s-xl bg-white px-4 text-sm text-[#25352f] transition outline-none placeholder:text-[#9ba19e] focus:border-[#9bc9bd] focus:bg-white focus:ring-4 focus:ring-[#087e68]/[0.07]"
            />
            <button
              type="submit"
              aria-label="اجرای جست‌وجو"
              className="grid size-11 shrink-0 place-items-center rounded-e-xl bg-[#f7bb45] text-[#222831]"
            >
              <Search size={18} aria-hidden="true" />
            </button>
          </form>
        </StoreHomeOnly>
        <div className="ms-auto flex shrink-0 items-center gap-2">
          <Link
            prefetch={false}
            href="/store/account/wishlist"
            aria-label="علاقه‌مندی‌ها"
            className="hidden size-10 place-items-center rounded-xl text-white hover:bg-white/10 sm:grid"
          >
            <Heart size={19} aria-hidden />
          </Link>
          <Link
            prefetch={false}
            href="/store/account/profile"
            aria-label={dictionary.customer.account}
            className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-xl border border-white/30 px-2 text-[13px] font-bold text-white transition hover:bg-white/10 sm:px-4"
          >
            <UserRound size={17} aria-hidden />
            <span className="hidden sm:inline">
              {dictionary.customer.account}
            </span>
          </Link>
          <Link
            prefetch={false}
            href="/store/account/orders"
            className="hidden min-h-11 items-center rounded-xl px-2 text-sm font-semibold text-white hover:bg-white/10 xl:flex"
          >
            {dictionary.orders.customerTitle}
          </Link>
          <StoreCartLink />
        </div>
      </div>
      <div className="hidden border-t border-white/15 bg-[#10575c] lg:block">
        <nav
          aria-label="ناوبری فروشگاه"
          className="mx-auto hidden max-w-[1280px] items-center gap-6 px-10 text-[13px] font-semibold text-white lg:flex [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center"
        >
          <Link
            href="/store/categories"
            className="transition hover:text-[#f7bb45]"
          >
            دسته‌بندی‌ها
          </Link>
          <Link
            href="/store/products"
            className="transition hover:text-[#f7bb45]"
          >
            {labels.catalogTitle}
          </Link>
          <Link href="/store/deals" className="transition hover:text-[#f7bb45]">
            {labels.deals}
          </Link>
          <Link
            href="/store/products?sort=best-selling"
            className="transition hover:text-[#f7bb45]"
          >
            {labels.bestSellers}
          </Link>
          <Link
            href="/store/magazine"
            className="transition hover:text-[#f7bb45]"
          >
            مجله اورجینال‌پل
          </Link>
        </nav>
      </div>
      <StoreHomeOnly includePublicPages>
        <form
          action="/store/search"
          role="search"
          aria-label="جست‌وجو در فروشگاه"
          className="relative mx-4 mb-3 md:hidden"
        >
          <Search
            size={17}
            aria-hidden
            className="pointer-events-none absolute start-3.5 top-1/2 z-10 -translate-y-1/2 text-[#929a96]"
          />
          <StoreSearchInput
            label={labels.search}
            suggestionsLabel={labels.searchSuggestions}
            placeholder="جست‌وجوی محصولات..."
            className="h-10 w-full rounded-xl border border-[#eeece7] bg-white ps-10 pe-3 text-sm text-[#25352f] outline-none placeholder:text-[#9ba19e] focus:border-[#9bc9bd]"
          />
        </form>
      </StoreHomeOnly>
    </header>
  );
}
