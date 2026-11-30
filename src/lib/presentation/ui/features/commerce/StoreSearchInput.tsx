"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

interface Suggestion {
  slug: string;
  name: string;
}

export default function StoreSearchInput({
  label,
  suggestionsLabel,
  initial = "",
  placeholder = label,
  categorySlug,
  className,
  containerClassName,
}: {
  label: string;
  suggestionsLabel: string;
  initial?: string;
  placeholder?: string;
  categorySlug?: string;
  className: string;
  containerClassName?: string;
}) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<{
    query: string;
    items: Suggestion[];
  } | null>(null);
  const query = value.trim();

  useEffect(() => {
    if (!open || query.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: query });
        if (categorySlug) params.set("category", categorySlug);
        const response = await fetch(
          `/api/store/products/suggestions?${params}`,
          { signal: controller.signal },
        );
        if (!response.ok) return;
        const payload = (await response.json()) as { items: Suggestion[] };
        if (!controller.signal.aborted)
          setResults({ query, items: payload.items });
      } catch {
        // The regular search remains available when suggestions fail.
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [categorySlug, open, query]);

  const items = open && results?.query === query ? results.items : [];
  return (
    <div
      className={containerClassName ?? "relative"}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && items.length) {
          input.current?.focus();
          setOpen(false);
        }
      }}
    >
      <input
        ref={input}
        type="search"
        name="q"
        aria-label={label}
        aria-controls={items.length ? listId : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        maxLength={120}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
        }}
        className={className}
      />
      {items.length > 0 && (
        <ul
          id={listId}
          aria-label={suggestionsLabel}
          className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-[#dce9e1] bg-white p-1 text-[#263630] shadow-lg"
        >
          {items.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/store/product/${encodeURIComponent(item.slug)}`}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-[#edf6f0] focus-visible:bg-[#edf6f0]"
                onClick={() => setOpen(false)}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
