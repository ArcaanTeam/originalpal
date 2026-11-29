import { cookies } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { readPublishedReviews } from "@/lib/infrastructure/persistence/review/readPublishedReviews";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import ProductReviewsUI from "./ProductReviewsUI";
import ReviewForm from "./ReviewForm";

const numbers = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });
const rating = (value: number) => `${numbers.format(value)} از ۵`;

export default async function ProductReviews({
  productId,
}: {
  productId: string;
}) {
  await connection();
  const [result, jar] = await Promise.all([
    readPublishedReviews(productId),
    cookies(),
  ]);
  const { count, average, reviews } = result;
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token && (await readCustomerSession(token));
  return (
    <ProductReviewsUI
      action={
        customer ? (
          <ReviewForm productId={productId} />
        ) : (
          <Link
            href="/store/account/profile"
            className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
          >
            ورود برای ثبت دیدگاه
          </Link>
        )
      }
      heading="دیدگاه‌های خریداران"
      empty="هنوز دیدگاهی برای این محصول منتشر نشده است."
      summary={
        count ? `${rating(average)} · ${numbers.format(count)} دیدگاه` : null
      }
      reviews={reviews.map((review) => ({
        ...review,
        rating: rating(review.rating),
      }))}
    />
  );
}
