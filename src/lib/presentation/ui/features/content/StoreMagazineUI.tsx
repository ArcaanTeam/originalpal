import Link from "next/link";
import type {
  MagazineFilters,
  MagazineTopic,
} from "@/lib/application/port/magazine";
import StoreMagazineCards, {
  type MagazineArticleView,
} from "./StoreMagazineCards";

const link =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function StoreMagazineUI({
  articles,
  taxonomy,
  selection,
  filterLabels,
  translations: t,
}: {
  articles: MagazineArticleView[];
  taxonomy: MagazineTopic[];
  selection: MagazineFilters;
  filterLabels: Record<"category" | "tag" | "all" | "apply" | "clear", string>;
  translations: Record<"title" | "empty" | "back", string>;
}) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link href="/store" className={link}>
          {t.back}
        </Link>
        <h1 className="text-3xl font-black">{t.title}</h1>
        {(taxonomy.length > 0 || selection.category || selection.tag) && (
          <form
            action="/store/magazine"
            className="flex flex-wrap items-end gap-3"
          >
            {(["category", "tag"] as const).map((kind) => {
              const options = taxonomy.filter((topic) => topic.kind === kind);
              return (
                <label
                  key={kind}
                  className="grid min-w-36 grow gap-1 text-sm font-semibold sm:grow-0"
                >
                  {filterLabels[kind]}
                  <select
                    name={kind}
                    defaultValue={selection[kind] ?? ""}
                    className="min-h-11 rounded-xl border border-[#dce9e1] bg-white px-3"
                  >
                    <option value="">{filterLabels.all}</option>
                    {options.map(({ slug, name }) => (
                      <option key={slug} value={slug}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-[#087e68] px-4 text-sm font-bold text-white"
            >
              {filterLabels.apply}
            </button>
            {(selection.category || selection.tag) && (
              <Link href="/store/magazine" className={link}>
                {filterLabels.clear}
              </Link>
            )}
          </form>
        )}
        {articles.length ? (
          <StoreMagazineCards articles={articles} />
        ) : (
          <p className="rounded-xl border border-[#eeece7] bg-white p-5">
            {t.empty}
          </p>
        )}
      </div>
    </main>
  );
}
