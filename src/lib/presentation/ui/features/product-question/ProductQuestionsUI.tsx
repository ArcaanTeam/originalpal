import type { ReactNode } from "react";
import type { PublishedProductQuestion } from "@/lib/application/port/product-question";

export default function ProductQuestionsUI({
  questions,
  action,
}: {
  questions: readonly PublishedProductQuestion[];
  action: ReactNode;
}) {
  return (
    <section
      id="product-questions"
      aria-labelledby="product-questions-title"
      className="mt-6 space-y-4 rounded-3xl border border-[#eeece7] bg-white p-5 sm:p-8"
    >
      <h2 id="product-questions-title" className="text-xl font-bold">
        پرسش و پاسخ محصول
      </h2>
      {questions.length ? (
        <ul className="divide-y divide-[#eeece7]">
          {questions.map(({ id, body, answer }) => (
            <li key={id} className="space-y-2 py-4">
              <h3 className="font-semibold break-words whitespace-pre-wrap">
                {body}
              </h3>
              {answer ? (
                <p className="text-sm leading-7 break-words whitespace-pre-wrap">
                  <span className="font-semibold">پاسخ فروشگاه </span>
                  {answer}
                </p>
              ) : (
                <p className="text-sm text-[#58665f]">در انتظار پاسخ</p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#58665f]">
          هنوز پرسشی برای این محصول منتشر نشده است.
        </p>
      )}
      {action}
    </section>
  );
}
