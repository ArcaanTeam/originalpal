import Link from "next/link";
import { SearchX } from "lucide-react";

const actionClass =
  "inline-flex min-h-11 items-center rounded-xl border border-[#dce9e1] px-4 text-sm font-semibold text-[#145b4e] hover:underline";

export default function StoreSearchEmptyUI({
  clearHref,
  translations: t,
}: {
  clearHref?: string;
  translations: Record<
    | "title"
    | "description"
    | "clear"
    | "categories"
    | "home"
    | "spellingTip"
    | "simplifyTip",
    string
  >;
}) {
  return (
    <section
      aria-labelledby="search-empty-heading"
      className="space-y-4 rounded-2xl border border-[#dce9e1] bg-white p-5 sm:p-8"
    >
      <div className="grid size-12 place-items-center rounded-xl bg-[#edf6f1] text-[#087e68]">
        <SearchX size={24} aria-hidden="true" />
      </div>
      <h2 id="search-empty-heading" className="text-xl font-bold">
        {t.title}
      </h2>
      <p className="text-sm leading-7 text-[#56625d]">{t.description}</p>
      <ul className="list-inside list-disc space-y-1 text-sm leading-6 text-[#56625d]">
        <li>{t.spellingTip}</li>
        <li>{t.simplifyTip}</li>
      </ul>
      <div className="flex flex-wrap gap-2">
        {clearHref && (
          <Link href={clearHref} className={actionClass}>
            {t.clear}
          </Link>
        )}
        <Link href="/store/categories" className={actionClass}>
          {t.categories}
        </Link>
        <Link href="/store" className={actionClass}>
          {t.home}
        </Link>
      </div>
    </section>
  );
}
