import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowUpLeft,
  ChevronLeft,
  Headphones,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  readStorefrontFooter,
  searchPublishedProducts,
} from "@/lib/infrastructure/container";
import { isGuestOrderSubmissionEnabled } from "@/lib/infrastructure/env";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import {
  StoreCategoryRail,
  StoreCategoryShortcuts,
} from "@/lib/presentation/ui/features/category/StoreCategoryPages";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import StoreBrandRail from "@/lib/presentation/ui/features/commerce/StoreBrandRail";
import {
  getStoreSearchTerm,
  type StoreSearchParams,
} from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";
import StoreHomeCatalogRail from "@/lib/presentation/ui/features/commerce/StoreHomeCatalogRail";
import StoreProductCards from "@/lib/presentation/ui/features/commerce/StoreProductCards";
import StorePromotions from "@/lib/presentation/ui/features/commerce/StorePromotions";
import loadStoreProductCards from "@/lib/presentation/ui/features/commerce/loadStoreProductCards";
import { StoreMagazineRail } from "@/lib/presentation/ui/features/content/StoreMagazinePages";
import StoreNewsletterForm from "@/lib/presentation/ui/features/content/StoreNewsletterForm";
import { submitNewsletter } from "./newsletter-actions";

const dictionary = getDictionary();
const labels = dictionary.store;

async function StorePageContent({
  searchParams,
}: {
  searchParams: StoreSearchParams;
}) {
  const query = await getStoreSearchTerm(searchParams);
  const [products, footerPages] = await Promise.all([
    searchPublishedProducts(query),
    readStorefrontFooter(),
  ]);
  const cards = await loadStoreProductCards(products.slice(-8).reverse());
  return (
    <main className="min-h-screen bg-[#fbfbf9] text-[#263630]" dir="rtl">
      <div className="mx-auto max-w-[1280px] px-4 pt-5 pb-16 sm:px-7 sm:pt-8 lg:px-10">
        {!isGuestOrderSubmissionEnabled() && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900"
          >
            ثبت سفارش در این محیط فعال نیست.
          </p>
        )}
        <StoreCategoryShortcuts />
        <StorePromotions>
          <section className="relative isolate flex min-h-56 overflow-hidden rounded-[24px] bg-[#e8f3ec] sm:min-h-[370px] lg:min-h-[410px]">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_50%,rgba(141,194,167,.38),transparent_38%),linear-gradient(110deg,#eaf3eb_0%,#e7f2ec_54%,#d7eae0_100%)]" />
            <div className="relative z-10 flex w-full flex-col justify-center px-5 py-5 sm:w-[58%] sm:px-10 sm:py-9 lg:px-16">
              <span className="mb-4 hidden w-fit items-center gap-1.5 rounded-full border border-[#c4dfd0] bg-white/65 px-3 py-1.5 text-[10px] font-bold text-[#28785e] sm:flex sm:text-xs">
                <Sparkles size={13} /> انتخاب هوشمندانه، خرید مطمئن
              </span>
              <h1 className="max-w-[520px] text-[27px] leading-[1.65] font-black tracking-tight text-[#173a30] sm:text-[38px] lg:text-[46px]">
                کیفیت اصل،
                <br />
                <span className="text-[#087e68]">با قیمتی که دوست دارید</span>
              </h1>
              <p className="mt-2 max-w-[390px] text-[12px] leading-7 text-[#63756d] sm:mt-3 sm:text-[14px]">
                دنیای محصولات دیجیتال و روزمره را با ضمانت اصالت و ارسال سریع
                کشف کنید.
              </p>
              <a
                href="#recent-products"
                className="mt-4 flex h-11 w-fit items-center gap-2 rounded-xl bg-[#087e68] px-5 text-[12px] font-bold text-white shadow-lg shadow-[#087e68]/20 transition hover:bg-[#066b59] sm:mt-6"
              >
                مشاهده محصولات <ArrowLeft size={16} />
              </a>
              <div className="mt-7 hidden items-center gap-4 text-[10px] font-semibold text-[#71827a] sm:flex sm:gap-6 sm:text-[11px]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-[#087e68]" /> ضمانت
                  اصالت کالا
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck size={15} className="text-[#087e68]" /> ارسال سریع
                </span>
              </div>
            </div>
            <div
              aria-hidden
              className="absolute top-0 bottom-0 left-0 hidden w-[48%] items-center justify-center sm:flex"
            >
              <div className="absolute top-[17%] left-[18%] size-44 rounded-full bg-white/40 blur-2xl lg:size-64" />
              <div className="relative flex items-center justify-center">
                <div className="absolute top-4 -right-20 grid size-32 rotate-[-11deg] place-items-center rounded-[28px] border border-white/70 bg-white/55 text-6xl shadow-xl shadow-[#517c64]/10 backdrop-blur-sm lg:size-40 lg:text-7xl">
                  🎧
                </div>
                <div className="relative z-10 grid size-44 rotate-[7deg] place-items-center rounded-[32px] border border-white/70 bg-white/70 text-8xl shadow-[0_25px_55px_-25px_rgba(17,66,47,.38)] backdrop-blur-md lg:size-60 lg:text-[130px]">
                  📱
                </div>
                <div className="absolute -bottom-7 -left-16 grid size-28 rotate-[-8deg] place-items-center rounded-[26px] border border-white/70 bg-white/65 text-6xl shadow-lg backdrop-blur lg:size-36 lg:text-7xl">
                  ⌚
                </div>
              </div>
            </div>
            <div className="absolute -right-12 -bottom-16 -z-10 size-48 rounded-full border-[22px] border-white/20 sm:hidden" />
          </section>
        </StorePromotions>
        <StoreCategoryRail />
        <Suspense>
          <StoreBrandRail />
        </Suspense>
        <Suspense>
          <StoreHomeCatalogRail kind="offers" />
          <StoreHomeCatalogRail kind="popular" />
        </Suspense>

        <section
          id="recent-products"
          className="mt-10 rounded-[22px] bg-[#173d33] p-4 sm:mt-14 sm:p-6 lg:p-7"
        >
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-[#f3b653] text-[#263630]">
                <ShoppingBag aria-hidden="true" size={19} />
              </span>
              <h2 className="text-base font-black text-white sm:text-lg">
                {labels.recentProducts}
              </h2>
            </div>
            <Link
              href="/store/products"
              className="flex min-h-11 items-center gap-1 text-xs font-bold text-[#cde7dc] transition hover:text-white"
            >
              {labels.catalogTitle} <ChevronLeft size={15} />
            </Link>
          </div>
          {cards.length ? (
            <StoreProductCards
              products={cards}
              translations={labels}
              heading="h3"
            />
          ) : (
            <p className="rounded-xl bg-white/10 px-4 py-10 text-center text-sm text-white">
              {query ? labels.noResults : labels.emptyCatalog}
            </p>
          )}
        </section>

        <Suspense>
          <StoreMagazineRail />
        </Suspense>
        <section
          id="support"
          className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#e9eee9] bg-white px-5 py-5 sm:mt-12 sm:flex-row sm:px-8"
        >
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[#f2f7f3] text-[#087e68]">
              <Headphones size={19} />
            </span>
            <div>
              <h2 className="text-sm font-black">
                برای انتخاب بهتر، کنار شماییم
              </h2>
              <p className="mt-1 text-[10px] text-[#838d87]">
                پاسخ‌گوی پرسش‌های شما درباره محصولات
              </p>
            </div>
          </div>
          <Link
            href="/store/contact"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#dce9e1] px-4 text-xs font-bold text-[#087e68] transition hover:bg-[#f2f7f3] sm:w-auto"
          >
            تماس با پشتیبانی <ArrowUpLeft size={15} />
          </Link>
        </section>
      </div>
      <footer className="border-t border-[#ecebe6] bg-white">
        <StoreNewsletterForm
          submit={submitNewsletter}
          translations={dictionary.newsletter}
        />
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-6 text-center text-[10px] text-[#8a938e] sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-10">
          <span className="font-black text-[#34433d]">
            اورجینال‌پل{" "}
            <span className="font-normal text-[#8a938e]">
              · خریدی مطمئن، هر روز
            </span>
          </span>
          <span>© تمامی حقوق برای اورجینال‌پل محفوظ است.</span>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
            <Link
              href="/store/faq"
              className="font-semibold text-[#087e68] underline-offset-4 hover:underline"
            >
              {dictionary.faq.title}
            </Link>
            <Link
              href="/store/magazine"
              className="font-semibold text-[#087e68] underline-offset-4 hover:underline"
            >
              {dictionary.magazine.title}
            </Link>
            {footerPages.map((page) => (
              <Link
                key={page.slug}
                href={`/store/pages/${encodeURIComponent(page.slug)}`}
                className="font-semibold text-[#087e68] underline-offset-4 hover:underline"
              >
                {page.title}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </main>
  );
}

export default function StorePage(props: { searchParams: StoreSearchParams }) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StorePageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
