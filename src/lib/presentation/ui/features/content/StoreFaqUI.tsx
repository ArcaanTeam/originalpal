"use client";

import Link from "next/link";
import { useState } from "react";

interface FaqView {
  id: string;
  question: string;
  answer: string;
}

const searchable = (value: string) =>
  value
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s\u200c]+/g, " ")
    .trim()
    .toLowerCase();

export default function StoreFaqUI({
  items,
  translations: t,
}: {
  items: FaqView[];
  translations: Record<
    "title" | "empty" | "back" | "search" | "clearSearch" | "noMatches",
    string
  >;
}) {
  const [query, setQuery] = useState("");
  const terms = searchable(query).split(" ").filter(Boolean);
  const matches = items.filter(({ question, answer }) => {
    const candidate = searchable(question + " " + answer);
    return terms.every((term) => candidate.includes(term));
  });
  return (
    <main
      id="store-content"
      tabIndex={-1}
      className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {t.back}
        </Link>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        {items.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#dce9e1] bg-white px-3 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="min-h-11 rounded-xl border bg-white px-3 text-sm font-semibold text-[#087e68]"
              >
                {t.clearSearch}
              </button>
            )}
          </div>
        )}
        {matches.length === 0 ? (
          <p className="rounded-xl border border-[#eeece7] bg-white p-5">
            {items.length ? t.noMatches : t.empty}
          </p>
        ) : (
          <div className="space-y-3">
            {matches.map((item) => (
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
