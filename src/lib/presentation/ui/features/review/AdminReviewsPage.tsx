import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { listPendingReviews } from "@/lib/infrastructure/persistence/review/reviewModeration";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import ReviewDecision from "./ReviewDecision";
import ReviewMedia from "./ReviewMedia";
import ReviewNotesUI from "./ReviewNotesUI";

const number = new Intl.NumberFormat("fa-IR");

export default async function AdminReviewsPage() {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/reviews");
  const labels = getDictionary().reviewForm;
  const reviews = await listPendingReviews();
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">بررسی دیدگاه‌های محصولات</h1>
      {reviews.length ? (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="space-y-2 rounded-xl border bg-card p-4"
            >
              <p className="text-sm text-muted-foreground">
                {review.product} · {number.format(review.rating)} از ۵
              </p>
              <h2 className="font-semibold">{review.title}</h2>
              <p className="text-sm text-muted-foreground">
                {review.author} · {faDateTimeFormatter.format(review.createdAt)}
              </p>
              <p className="break-words whitespace-pre-wrap">{review.body}</p>
              <ReviewNotesUI
                pros={review.pros}
                cons={review.cons}
                translations={labels}
              />
              <ReviewMedia files={review.media} />
              <ReviewDecision id={review.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border bg-card p-4">
          دیدگاهی در انتظار بررسی نیست.
        </p>
      )}
    </main>
  );
}
