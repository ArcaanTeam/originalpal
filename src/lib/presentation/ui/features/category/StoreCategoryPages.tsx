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
import { isCustomerAuthEnabled } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCatalogPage, {
  type StoreSearchParams,
} from "@/lib/presentation/ui/features/commerce/StoreCatalogPage";
import Link from "@/lib/presentation/ui/features/commerce/StoreLink";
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
  const categories = (await readCategories()).slice(0, 10);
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

export async function StoreCategoryRail({
  placement,
}: {
  placement: "desktop" | "mobile";
}) {
  await connection();
  const [categories, customer] = await Promise.all([
    readCategories(),
    customerFromCookies(),
  ]);
  const roots = categories.filter(({ parentId }) => !parentId).slice(0, 6);
  const childrenByRoot = Map.groupBy(categories, ({ parentId }) => parentId);
  const showSignIn = !customer && isCustomerAuthEnabled();

  return (
    <section
      aria-labelledby={`home-category-title-${placement}`}
      className={
        placement === "desktop" ? "hidden pt-10 sm:block" : "pt-8 sm:hidden"
      }
    >
      <div className="mb-3 flex items-center justify-between">
        <h2
          id={`home-category-title-${placement}`}
          className="text-lg font-black"
        >
          {labels.category.title}
        </h2>
        <Link
          href="/store/categories"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#087e68] hover:underline"
        >
          {labels.category.all}
        </Link>
      </div>
      <div className="grid auto-cols-[minmax(14rem,76%)] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:grid-flow-row sm:grid-cols-2 lg:grid-cols-4">
        {roots.map(({ id, slug, name }) => {
          const children = (childrenByRoot.get(id) ?? []).slice(0, 4);
          const Icon = categoryIcons[slug] ?? Grid2X2;
          return (
            <article
              key={id}
              className="flex flex-col gap-3 rounded-xl border border-[#e9eee9] bg-white p-4"
            >
              <h3 className="flex items-center gap-2 font-bold">
                <Icon size={18} aria-hidden="true" className="text-[#087e68]" />
                {name}
              </h3>
              {!!children.length && (
                <ul className="grid grid-cols-2 gap-2">
                  {children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={categoryHref(child.slug)}
                        className="flex min-h-11 items-center rounded-lg bg-[#edf6f1] px-2 py-1 text-xs font-semibold hover:text-[#087e68]"
                      >
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href={categoryHref(slug)}
                aria-label={`مشاهدهٔ محصولات ${name}`}
                className="mt-auto inline-flex min-h-11 w-fit items-center text-sm font-semibold text-[#087e68] hover:underline"
              >
                مشاهده بیشتر
              </Link>
            </article>
          );
        })}
        {showSignIn && (
          <aside className="flex flex-col justify-center gap-3 rounded-xl border border-[#dce9e1] bg-[#edf6f1] p-4">
            <h3 className="font-bold">برای دیدن سفارش‌ها وارد شوید</h3>
            <Link
              href="/store/account/profile"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#087e68] px-3 text-sm font-semibold text-white"
            >
              ورود به حساب
            </Link>
          </aside>
        )}
      </div>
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
