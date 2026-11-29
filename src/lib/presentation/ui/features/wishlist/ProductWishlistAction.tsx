import Link from "next/link";
import { connection } from "next/server";
import { hasWishlistItem } from "@/lib/infrastructure/persistence/customer/drizzleWishlist";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import WishlistButton from "./WishlistButton";

export default async function ProductWishlistAction({
  productId,
}: {
  productId: string;
}) {
  await connection();
  const customer = await customerFromCookies();
  if (!customer) {
    return (
      <Link
        className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#087e68]"
        href="/store/account/profile"
      >
        ورود برای ذخیره در علاقه‌مندی‌ها
      </Link>
    );
  }
  return (
    <WishlistButton
      productId={productId}
      saved={await hasWishlistItem(customer.id, productId)}
    />
  );
}
