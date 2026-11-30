import Link from "next/link";
import { connection } from "next/server";
import { hasWishlistItem } from "@/lib/infrastructure/persistence/customer/drizzleWishlist";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import WishlistButton from "./WishlistButton";

export default async function ProductWishlistAction({
  productId,
  productSlug,
}: {
  productId: string;
  productSlug: string;
}) {
  await connection();
  const customer = await customerFromCookies();
  if (!customer) {
    return (
      <Link
        id="product-wishlist"
        className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#087e68]"
        href={customerSignInHref(
          `/store/product/${productSlug}#product-wishlist`,
        )}
      >
        ورود برای ذخیره در علاقه‌مندی‌ها
      </Link>
    );
  }
  return (
    <div id="product-wishlist">
      <WishlistButton
        productId={productId}
        saved={await hasWishlistItem(customer.id, productId)}
      />
    </div>
  );
}
