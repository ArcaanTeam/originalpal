import Link from "next/link";

interface FaqView {
  id: string;
  question: string;
  answer: string;
}

export default function StoreFaqUI({
  items,
  translations: t,
}: {
  items: FaqView[];
  translations: Record<"title" | "empty" | "back", string>;
}) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {t.back}
        </Link>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        {items.length === 0 ? (
          <p className="rounded-xl border border-[#eeece7] bg-white p-5">
            {t.empty}
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <details
                key={item.id}
                className="rounded-xl border border-[#eeece7] bg-white px-4 sm:px-5"
              >
                <summary className="min-h-11 cursor-pointer py-3 leading-7 font-semibold">
                  {item.question}
                </summary>
                <p className="pb-4 text-sm leading-7 wrap-break-word whitespace-pre-wrap text-[#47574f]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
