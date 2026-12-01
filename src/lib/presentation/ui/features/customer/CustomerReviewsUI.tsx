import Link from "next/link";
import type { ReactNode } from "react";

interface CustomerReviewView {
  id: string;
  product: string;
  productHref?: string;
  title: string;
  body: string;
  notes?: ReactNode;
  attachments?: ReactNode;
  rating: string;
  status: string;
  date: string;
}

const link =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function CustomerReviewsUI({
  items,
  previousHref,
  nextHref,
  translations: t,
}: {
  items: CustomerReviewView[];
  previousHref?: string;
  nextHref?: string;
  translations: Record<
    "title" | "empty" | "account" | "previous" | "next",
    string
  >;
}) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href="/store/account/profile" className={link}>
          {t.account}
        </Link>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        {items.length ? (
          <ul className="space-y-3">
            {items.map((review) => (
              <li
                key={review.id}
                className="space-y-2 rounded-xl border border-[#eeece7] bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">{review.title}</h2>
                  <span className="rounded-full bg-[#e8f3ec] px-3 py-1 text-sm text-[#173a30]">
                    {review.status}
                  </span>
                </div>
                <p className="text-sm text-[#56625d]">
                  {review.rating} · {review.date}
                </p>
                <p className="leading-7 wrap-break-word whitespace-pre-wrap">
                  {review.body}
                </p>
                {review.notes}
                {review.attachments}
                {review.productHref ? (
                  <Link href={review.productHref} className={link}>
                    {review.product}
                  </Link>
                ) : (
                  <p className="text-sm text-[#56625d]">{review.product}</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-[#eeece7] bg-white p-5">
            {t.empty}
          </p>
        )}
        <div className="flex gap-4">
          {previousHref && (
            <Link href={previousHref} className={link}>
              {t.previous}
            </Link>
          )}
          {nextHref && (
            <Link href={nextHref} className={link}>
              {t.next}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
