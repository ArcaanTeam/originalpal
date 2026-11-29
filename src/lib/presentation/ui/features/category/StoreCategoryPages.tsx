import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import {
  getStoreCategory,
  listCategories,
} from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCatalogUI from "@/lib/presentation/ui/features/commerce/StoreCatalogUI";
import loadStoreProductCards from "@/lib/presentation/ui/features/commerce/loadStoreProductCards";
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

export async function StoreCategoryRail() {
  await connection();
  const roots = (await listCategories())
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

export async function StoreCategoryPage({ slug }: { slug: string }) {
  const { category, products } = await loadStoreCategory(slug);
  return (
    <StoreCatalogUI
      translations={labels.store}
      title={category.name}
      query=""
      products={await loadStoreProductCards(products)}
      emptyMessage={labels.category.emptyProducts}
    />
  );
}
