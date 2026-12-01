import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { applyUnitDiscount } from "@/lib/domain/pricing/productDiscount";
import { listWishlist } from "@/lib/infrastructure/persistence/customer/drizzleWishlist";
import { readActiveProductDiscounts } from "@/lib/infrastructure/persistence/product/readActiveProductDiscounts";
import { readProductGalleryCovers } from "@/lib/infrastructure/persistence/product/readProductGallery";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreProductImage from "@/lib/presentation/ui/features/commerce/StoreProductImage";
import ClearWishlist from "./ClearWishlist";
import WishlistButton from "./WishlistButton";

const number = new Intl.NumberFormat("fa-IR");

export default async function WishlistPage({
  searchParams,
}: {
  searchParams: Promise<{ before?: string | string[] }>;
}) {
  await connection();
  const [customer, query] = await Promise.all([
    customerFromCookies(),
    searchParams,
  ]);
  if (!customer) redirect(customerSignInHref("/store/account/wishlist"));
  const items = await listWishlist(
    customer.id,
    z.uuid().safeParse(query.before).data,
  );
  const [discounts, covers] = await Promise.all([
    readActiveProductDiscounts(items.map(({ id }) => id)),
    readProductGalleryCovers(
      items
        .filter(({ imageUrl, imageAlt }) => !imageUrl || !imageAlt)
        .map(({ id }) => id),
    ),
  ]);
  const toman = getDictionary().store.toman;
  const price = (item: (typeof items)[number]) => {
    const discount = discounts.get(item.id);
    return discount
      ? applyUnitDiscount(item.priceToman, discount)
      : item.priceToman;
  };
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link
          href="/store/account/profile"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
        >
          حساب کاربری
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold">علاقه‌مندی‌ها</h1>
          {items.length > 0 && <ClearWishlist />}
        </div>
        {items.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {items.slice(0, 24).map((item) => {
              const currentPrice = price(item);
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-[#eeece7] bg-white p-4"
                >
                  <div className="relative grid aspect-video place-items-center overflow-hidden rounded-lg bg-emerald-50 text-[#087e68]">
                    <StoreProductImage
                      image={
                        item.imageUrl && item.imageAlt
                          ? { url: item.imageUrl, alt: item.imageAlt }
                          : covers.get(item.id)
                      }
                    />
                  </div>
                  <h2 className="mt-3 font-semibold">
                    <Link
                      href={`/store/product/${item.slug}`}
                      className="hover:underline"
                    >
                      {item.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm">
                    {number.format(currentPrice)} {toman}
                  </p>
                  {currentPrice !== item.priceToman && (
                    <del className="text-xs text-[#68756e]">
                      {number.format(item.priceToman)} {toman}
                    </del>
                  )}
                  <WishlistButton productId={item.id} saved />
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="space-y-2 rounded-xl border border-[#eeece7] bg-white p-4">
            <p>هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید.</p>
            <Link
              href="/store/products"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
            >
              مشاهده محصولات
            </Link>
          </div>
        )}
        {items.length > 24 && (
          <Link
            href={`?before=${items[23].id}`}
            className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
          >
            محصولات بیشتر
          </Link>
        )}
      </div>
    </main>
  );
}
