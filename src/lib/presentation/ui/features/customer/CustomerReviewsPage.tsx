import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import { listCustomerReviews } from "@/lib/infrastructure/container";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import {
  formatMessage,
  getDictionary,
} from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import ReviewMedia from "@/lib/presentation/ui/features/review/ReviewMedia";
import ReviewNotesUI from "@/lib/presentation/ui/features/review/ReviewNotesUI";
import CustomerReviewsUI from "./CustomerReviewsUI";

const pageSize = DEFAULT_PAGE_SIZE;
const maxPage = 50_000;
const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await connection();
  const customer = await customerFromCookies();
  if (!customer) redirect(customerSignInHref("/store/account/reviews"));

  const query = await searchParams;
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(maxPage)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const rows = await listCustomerReviews(
    customer.id,
    (page - 1) * pageSize,
    pageSize + 1,
  );
  const labels = getDictionary();

  return (
    <CustomerReviewsUI
      items={rows.slice(0, pageSize).map((review) => ({
        id: review.id,
        title: review.title,
        body: review.body,
        attachments: <ReviewMedia files={review.media} />,
        notes: (
          <ReviewNotesUI
            pros={review.pros}
            cons={review.cons}
            translations={labels.reviewForm}
          />
        ),
        status: labels.customerReviews.status[review.status],
        rating: formatMessage(labels.customerReviews.rating, {
          rating: number.format(review.rating),
        }),
        date: faDateTimeFormatter.format(review.date),
        product: review.product,
        productHref:
          review.productStatus === "Published"
            ? `/store/product/${encodeURIComponent(review.productSlug)}`
            : undefined,
      }))}
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < maxPage && rows.length > pageSize
          ? `?page=${page + 1}`
          : undefined
      }
      translations={{
        ...labels.customerReviews,
        account: labels.customer.account,
      }}
    />
  );
}
