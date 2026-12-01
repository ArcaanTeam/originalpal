import type { ReactNode } from "react";
import { Star } from "lucide-react";

export default function ProductReviewsUI({
  heading,
  summary,
  empty,
  reviews,
  action,
}: {
  action?: ReactNode;
  heading: string;
  summary: string | null;
  empty: string;
  reviews: readonly {
    id: string;
    author: string;
    rating: string;
    title: string;
    body: string;
    notes?: ReactNode;
    attachments?: ReactNode;
  }[];
}) {
  return (
    <section
      id="product-reviews"
      aria-labelledby="product-review-heading"
      className="mt-6 scroll-mt-32 rounded-3xl border border-[#eeece7] bg-white p-5 sm:p-8"
    >
      <h2 id="product-review-heading" className="text-xl font-bold">
        {heading}
      </h2>
      {summary && (
        <p className="mt-2 flex items-center gap-2 text-sm">
          <Star
            size={16}
            className="fill-amber-400 text-amber-500"
            aria-hidden
          />
          {summary}
        </p>
      )}
      {reviews.length > 0 ? (
        <ul className="mt-3 divide-y divide-[#eeece7]">
          {reviews.map(
            ({ id, author, rating, title, body, notes, attachments }) => (
              <li key={id} className="space-y-2 py-4">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-[#58665f]">
                  {author} · {rating}
                </p>
                <p className="text-sm leading-7 break-words whitespace-pre-wrap">
                  {body}
                </p>
                {notes}
                {attachments}
              </li>
            ),
          )}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-[#58665f]">{empty}</p>
      )}
      {action}
    </section>
  );
}
