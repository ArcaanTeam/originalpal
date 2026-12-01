import Link from "next/link";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import { getProductBySlug } from "@/lib/infrastructure/container";
import { readProductSpecifications } from "@/lib/infrastructure/persistence/product/readProductSpecifications";
import { parseSelection } from "@/lib/presentation/data/feature/compare/selection";
import StoreProductImage from "@/lib/presentation/ui/features/commerce/StoreProductImage";
import loadStoreProductCards from "@/lib/presentation/ui/features/commerce/loadStoreProductCards";
import RemoveComparedProduct from "./RemoveComparedProduct";
import { compareSpecificationRows } from "./compareSpecificationRows";

export default async function StoreComparePage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const { product } = await searchParams;
  const selection = parseSelection(
    typeof product === "string" ? [product] : product,
  );
  const results = await Promise.all(
    selection.map(async (slug) => {
      try {
        return await getProductBySlug(slug);
      } catch (error) {
        if (
          error instanceof ApplicationError &&
          error.code === ApplicationErrorCode.NotFound
        )
          return null;
        throw error;
      }
    }),
  );
  const missing = selection.filter((_, index) => results[index] === null);
  const products = results.filter((item) => item !== null);
  const [cards, specs] = await Promise.all([
    products.length ? loadStoreProductCards(products) : [],
    readProductSpecifications(products.map(({ id }) => id)),
  ]);
  const rows = [
    {
      key: "price",
      label: "قیمت",
      values: cards.map(({ priceLabel }) => priceLabel),
    },
    {
      key: "stock",
      label: "موجودی",
      values: cards.map(({ availability }) => availability.label),
    },
    { key: "sku", label: "کد محصول", values: products.map(({ sku }) => sku) },
    {
      key: "description",
      label: "توضیحات",
      values: cards.map(({ description }) => description || "—"),
    },
    ...compareSpecificationRows(
      products.map(({ id }) => specs.get(id) ?? []),
    ).map((row) => ({ ...row, key: "spec:" + row.key })),
  ];

  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-6xl space-y-5">
        <Link
          href="/store/products"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
        >
          افزودن کالا به مقایسه
        </Link>
        <h1 id="comparison-heading" className="text-2xl font-bold">
          مقایسه محصولات
        </h1>
        {missing.length > 0 && (
          <div>
            <p role="status">برخی محصولات انتخاب‌شده دیگر در دسترس نیستند.</p>
            <ul>
              {missing.map((slug) => (
                <li key={slug} className="flex items-center gap-3">
                  <bdi>{slug}</bdi>
                  <RemoveComparedProduct
                    slug={slug}
                    selection={selection}
                    name={slug}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
        {cards.length ? (
          <div
            role="region"
            aria-labelledby="comparison-heading"
            tabIndex={0}
            className="relative overflow-x-auto rounded-xl border border-[#eeece7] bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087e68]"
          >
            <table className="w-full text-start text-sm">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky start-0 z-10 bg-white p-4 text-start"
                  >
                    محصول
                  </th>
                  {cards.map((card, index) => (
                    <th
                      key={card.href}
                      scope="col"
                      className="min-w-48 p-4 text-start align-top"
                    >
                      <div className="relative mb-3 grid aspect-video place-items-center rounded-lg bg-emerald-50 text-[#087e68]">
                        <StoreProductImage image={card.image} />
                      </div>
                      <Link href={card.href} className="block hover:underline">
                        {card.name}
                      </Link>
                      <RemoveComparedProduct
                        slug={products[index].slug}
                        selection={selection}
                        name={card.name}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ key, label, values }) => (
                  <tr key={key} className="border-t border-[#eeece7]">
                    <th
                      scope="row"
                      className="sticky start-0 z-10 bg-white p-4 text-start align-top whitespace-nowrap"
                    >
                      {label}
                    </th>
                    {values.map((value, index) => (
                      <td
                        key={cards[index].href}
                        className="p-4 align-top leading-7"
                      >
                        <bdi>{value}</bdi>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>از فهرست محصولات، کالاهای موردنظرتان را به مقایسه اضافه کنید.</p>
        )}
      </div>
    </main>
  );
}
