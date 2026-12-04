import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readPendingReviewPage } from "@/lib/infrastructure/persistence/review/reviewModeration";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import {
  panelCollectionQuery,
  type CollectionPageParams,
} from "@/lib/presentation/http/panelCollectionQueries";
import { pendingReviewCollectionRules } from "@/lib/presentation/http/panelCollectionRules";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import { RoutedCollectionTable } from "@/lib/presentation/ui/components/ui/routed-collection-table";
import ReviewDecision from "./ReviewDecision";
import ReviewMedia from "./ReviewMedia";
import ReviewNotesUI from "./ReviewNotesUI";

const number = new Intl.NumberFormat("fa-IR");

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/reviews");
  const labels = getDictionary().reviewForm;
  const query = panelCollectionQuery(
    await searchParams,
    pendingReviewCollectionRules,
  );
  const { rows: reviews, pagination } = await readPendingReviewPage(query);
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">بررسی دیدگاه‌های محصولات</h1>
      <RoutedCollectionTable
        state={{ query: { ...query, page: pagination.page }, pagination }}
        label="دیدگاه‌های محصولات"
        empty="دیدگاهی در انتظار بررسی نیست."
        columns={[
          { key: "title", label: "دیدگاه", searchable: true, sortable: true },
          { key: "product", label: "محصول", searchable: true, sortable: true },
          { key: "rating", label: "امتیاز", sortable: true },
          { key: "author", label: "نویسنده", searchable: true, sortable: true },
          { key: "createdAt", label: "تاریخ", sortable: true },
          { key: "actions", label: "بررسی" },
        ]}
        rows={reviews.map((review) => ({
          id: review.id,
          values: {
            title: review.title,
            product: review.product,
            rating: review.rating,
            author: review.author,
            createdAt: review.createdAt.getTime(),
          },
          cells: {
            rating: number.format(review.rating),
            createdAt: faDateTimeFormatter.format(review.createdAt),
            actions: (
              <details className="min-w-32">
                <summary className="min-h-11 cursor-pointer">
                  بررسی دیدگاه
                </summary>
                <p className="wrap-anywhere whitespace-pre-wrap">
                  {review.body}
                </p>
                <ReviewNotesUI
                  pros={review.pros}
                  cons={review.cons}
                  translations={labels}
                />
                <ReviewMedia files={review.media} />
                <ReviewDecision id={review.id} />
              </details>
            ),
          },
        }))}
      />
    </main>
  );
}
