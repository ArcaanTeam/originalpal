import Link from "next/link";
import { ChevronDown, ChevronLeft } from "lucide-react";

export interface CategoryView {
  id: string;
  title: string;
  href: string;
  children: CategoryView[];
}

const groupId = (id: string) => `category-${id}`;

function CategoryLinks({
  categories,
  nested = false,
}: {
  categories: CategoryView[];
  nested?: boolean;
}) {
  if (!categories.length) return null;
  return (
    <ul
      className={
        nested ? "border-s border-[#dce9e1] ps-3" : "grid gap-2 sm:grid-cols-2"
      }
    >
      {categories.map(({ id, title, href, children }) => (
        <li key={id} className={nested ? "" : "rounded-xl bg-[#edf6f1] px-3"}>
          <Link
            href={href}
            className="flex min-h-11 items-center gap-1 text-sm font-semibold text-[#145b4e] hover:underline"
          >
            {title}
            <ChevronLeft size={14} aria-hidden="true" />
          </Link>
          <CategoryLinks categories={children} nested />
        </li>
      ))}
    </ul>
  );
}

export default function StoreCategoriesUI({
  categories,
  translations,
}: {
  categories: CategoryView[];
  translations: { jump: string; browseGroup: string };
}) {
  const groupLinks = (category: CategoryView) => (
    <>
      <CategoryLinks categories={category.children} />
      <Link
        href={category.href}
        className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[#087e68] hover:underline"
      >
        {translations.browseGroup}
      </Link>
    </>
  );

  return (
    <>
      <div className="grid gap-3 md:hidden">
        {categories.map((category, index) => (
          <details
            key={category.id}
            name="store-category-groups"
            open={index === 0}
            className="group rounded-xl border border-[#e9eee9] bg-white"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-bold [&::-webkit-details-marker]:hidden">
              {category.title}
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="shrink-0 group-open:rotate-180"
              />
            </summary>
            <div className="px-4 pb-2">{groupLinks(category)}</div>
          </details>
        ))}
      </div>
      <div className="hidden items-start gap-5 md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav
          aria-label={translations.jump}
          className="sticky top-24 rounded-xl border border-[#e9eee9] bg-white p-2"
        >
          <ul>
            {categories.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${groupId(id)}`}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-[#edf6f1]"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-3">
          {categories.map((category) => (
            <section
              key={category.id}
              id={groupId(category.id)}
              className="scroll-mt-24 rounded-xl border border-[#e9eee9] bg-white p-4 target:border-[#087e68]"
            >
              <h2 className="mb-3 text-lg font-bold">{category.title}</h2>
              {groupLinks(category)}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
