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
import StoreCatalogPage, {
  type StoreSearchParams,
} from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";
import Link from "@/lib/presentation/ui/features/commerce/StoreLink";
import StoreCategoriesUI, { type CategoryView } from "./StoreCategoriesUI";
import { categoryHref } from "./categoryHref";

const labels = getDictionary();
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
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {labels.store.backToStore}
        </Link>
        <h1 className="text-2xl font-black">{labels.category.title}</h1>
        {roots.length > 0 ? (
          <StoreCategoriesUI
            categories={roots}
            translations={labels.category}
          />
        ) : (
          <p>{labels.category.empty}</p>
        )}
      </div>
    </main>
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
