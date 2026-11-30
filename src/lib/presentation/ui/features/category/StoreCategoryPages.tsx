import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import {
  Cable,
  Coffee,
  CookingPot,
  Grid2X2,
  Headphones,
  Laptop,
  Tent,
  type LucideIcon,
} from "lucide-react";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import {
  getStoreCategory,
  listCategories,
} from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCatalogPage, {
  type StoreSearchParams,
} from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";
import StoreCategoriesUI, { type CategoryView } from "./StoreCategoriesUI";

const labels = getDictionary();
const categoryHref = (slug: string) =>
  `/store/category/${encodeURIComponent(slug)}`;

export async function StoreCategoriesPage() {
  await connection();
  const categories = await listCategories();
  const byId = new Map(
    categories.map((category): [string, CategoryView] => [
      category.id,
      {
        id: category.id,
        title: category.name,
        href: categoryHref(category.slug),
        children: [],
      },
    ]),
  );
  const roots: CategoryView[] = [];
  for (const category of categories) {
    const view = byId.get(category.id)!;
    const parent = category.parentId ? byId.get(category.parentId) : undefined;
    (parent?.children ?? roots).push(view);
  }

  return (
    <main className="min-h-screen bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {labels.store.backToStore}
        </Link>
        <h1 className="text-2xl font-black">{labels.category.title}</h1>
        {roots.length > 0 ? (
          <StoreCategoriesUI categories={roots} />
        ) : (
          <p>{labels.category.empty}</p>
        )}
      </div>
    </main>
  );
}

const readCategories = cache(listCategories);
const categoryIcons: Record<string, LucideIcon> = {
  digital: Laptop,
  headphones: Headphones,
  charging: Cable,
  home: CookingPot,
  coffee: Coffee,
  travel: Tent,
};

export async function StoreCategoryShortcuts() {
  await connection();
  const categories = (await readCategories()).slice(0, 8);
  if (!categories.length) return null;

  return (
    <nav aria-label={labels.category.title} className="mb-4 sm:hidden">
      <ul className="flex gap-2 overflow-x-auto py-1">
        {categories.map(({ id, slug, name }) => {
          const Icon = categoryIcons[slug] ?? Grid2X2;
          return (
            <li key={id} className="w-24 shrink-0">
              <Link
                href={categoryHref(slug)}
                className="flex h-full flex-col items-center gap-1.5 rounded-xl border border-[#e9eee9] bg-white px-2 py-2 text-center text-xs font-semibold hover:text-[#087e68] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#087e68]"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-[#edf6f1] text-[#087e68]">
                  <Icon aria-hidden="true" size={18} />
                </span>
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export async function StoreCategoryRail() {
  await connection();
  const roots = (await readCategories())
    .filter((category) => !category.parentId)
    .slice(0, 6);
  return (
    <section id="categories" className="pt-9 sm:pt-12">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-black">{labels.category.title}</h2>
        <Link
          href="/store/categories"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#087e68] hover:underline"
        >
          {labels.category.all}
        </Link>
      </div>
      {roots.length > 0 && (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {roots.map((category) => (
            <li key={category.id}>
              <Link
                href={categoryHref(category.slug)}
                className="flex min-h-20 items-center justify-center rounded-xl border border-[#e9eee9] bg-white p-3 text-center text-sm font-semibold hover:text-[#087e68]"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export const loadStoreCategory = cache(async (slug: string) => {
  try {
    return await getStoreCategory(slug);
  } catch (error) {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    )
      notFound();
    throw error;
  }
});

export async function StoreCategoryPage({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: StoreSearchParams;
}) {
  const category = await loadStoreCategory(slug);
  return (
    <StoreCatalogPage
      searchParams={searchParams}
      pathname={categoryHref(category.slug)}
      category={category}
    />
  );
}
