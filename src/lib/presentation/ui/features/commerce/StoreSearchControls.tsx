import Link from "next/link";
import { ArrowDownUp, SlidersHorizontal, X } from "lucide-react";
import type { StoreSearchOptions } from "@/lib/presentation/http/product/storeCatalogQuery";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/lib/presentation/ui/components/ui/sheet";
import { storeResultsParams } from "./storeSearchOptions";

const field =
  "min-h-11 w-full rounded-xl border border-[#dce9e1] bg-white px-3 text-sm";

const submitClass =
  "col-span-2 min-h-11 justify-self-start rounded-xl bg-[#087e68] px-4 text-sm font-semibold text-white";

export default function StoreSearchControls({
  options,
  dealCategory,
  mobile,
  compact = false,
  sidebar = false,
  resetHref,
  action,
  brands,
  specifications,
  translations: t,
}: {
  options: StoreSearchOptions;
  dealCategory?: string;
  mobile?: boolean;
  compact?: boolean;
  sidebar?: boolean;
  resetHref?: string;
  action: string;
  brands: { slug: string; name: string }[];
  specifications: { key: string; label: string; values: string[] }[];
  translations: Record<
    | "filters"
    | "resetFilters"
    | "applySort"
    | "closeFilters"
    | "sort"
    | "sortDefault"
    | "priceAscending"
    | "priceDescending"
    | "bestSellers"
    | "maxPrice"
    | "stockOnly"
    | "applyFilters"
    | "brandFilter"
    | "specifications",
    string
  >;
}) {
  const sort = (
    <label className="grid gap-1 text-sm font-semibold">
      {t.sort}
      <select name="sort" defaultValue={options.sort} className={field}>
        <option value="default">{t.sortDefault}</option>
        <option value="price-asc">{t.priceAscending}</option>
        <option value="price-desc">{t.priceDescending}</option>
        <option value="best-selling">{t.bestSellers}</option>
      </select>
    </label>
  );
  const filters = (
    <>
      <label className="grid gap-1 text-sm font-semibold">
        {t.maxPrice}
        <input
          name="max"
          inputMode="numeric"
          maxLength={15}
          defaultValue={options.maxPrice}
          className={field}
        />
      </label>
      <label className="col-span-2 flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          name="stock"
          value="1"
          defaultChecked={options.stockOnly}
        />
        {t.stockOnly}
      </label>
      {brands.length > 0 && (
        <details
          className="col-span-2 rounded-xl border border-[#dce9e1] bg-white px-3"
          open={options.brands.length > 0}
        >
          <summary className="min-h-11 cursor-pointer content-center py-2 text-sm font-semibold">
            {t.brandFilter}
          </summary>
          <fieldset className="grid gap-x-4 pb-2 sm:grid-cols-2 lg:grid-cols-4">
            <legend className="sr-only">{t.brandFilter}</legend>
            {brands.map(({ slug, name }) => (
              <label
                key={slug}
                className="flex min-h-11 items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  name="brand"
                  value={slug}
                  defaultChecked={options.brands.includes(slug)}
                />
                {name}
              </label>
            ))}
          </fieldset>
        </details>
      )}
      {specifications.length > 0 && (
        <details
          className="col-span-2 rounded-xl border border-[#dce9e1] bg-white px-3"
          open={options.specifications.length > 0}
        >
          <summary className="min-h-11 cursor-pointer content-center py-2 text-sm font-semibold">
            {t.specifications}
          </summary>
          <div className="grid gap-3 pb-3 sm:grid-cols-2">
            {specifications.map(({ key, label, values }) => (
              <fieldset
                key={key}
                className="rounded-lg border border-[#dce9e1] px-2"
              >
                <legend className="px-1 text-sm font-semibold">{label}</legend>
                {values.map((value) => (
                  <label
                    key={value}
                    className="flex min-h-11 items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      name="spec"
                      value={key + ":" + value}
                      defaultChecked={options.specifications.some(
                        (filter) =>
                          filter.key === key && filter.values.includes(value),
                      )}
                    />
                    <bdi>{value}</bdi>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </details>
      )}
    </>
  );

  const reset = resetHref && (
    <Link
      href={resetHref}
      className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[#087e68] hover:underline"
    >
      {t.resetFilters}
    </Link>
  );

  if (!mobile && compact) {
    return (
      <div className="hidden w-full flex-wrap items-end gap-3 md:flex">
        {sort}
        <details
          className="min-w-36 rounded-xl border border-[#dce9e1] bg-white px-3"
          open={Boolean(
            options.maxPrice !== undefined ||
            options.stockOnly ||
            options.brands.length ||
            options.specifications.length,
          )}
        >
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">
            {t.filters}
          </summary>
          <div className="grid grid-cols-2 gap-3 pb-3">{filters}</div>
        </details>
        <button type="submit" className={submitClass}>
          {t.applyFilters}
        </button>
        {reset}
      </div>
    );
  }

  if (!mobile) {
    return (
      <div
        className={
          sidebar
            ? "hidden w-full grid-cols-2 gap-3 pt-2 md:grid [&>label:first-child]:col-span-2 [&>label:nth-child(2)]:col-span-2"
            : "hidden w-full grid-cols-2 gap-3 pt-2 md:grid"
        }
      >
        {sort}
        {filters}
        <button type="submit" className={submitClass}>
          {t.applyFilters}
        </button>
        {reset}
      </div>
    );
  }

  const parameters = storeResultsParams(options);
  const sheets = [
    {
      title: t.filters,
      icon: SlidersHorizontal,
      fields: filters,
      retained: ["q", "sort"],
      submit: t.applyFilters,
    },
    {
      title: t.sort,
      icon: ArrowDownUp,
      fields: sort,
      retained: ["q", "max", "stock", "brand", "spec"],
      submit: t.applySort,
    },
  ];
  return (
    <div className="flex w-full gap-2 md:hidden">
      {sheets.map(({ title, icon: Icon, fields, retained, submit }) => (
        <Sheet key={title + (resetHref ?? "")}>
          <SheetTrigger className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dce9e1] bg-white px-3 text-sm font-semibold">
            <Icon size={16} aria-hidden="true" />
            {title}
          </SheetTrigger>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-[#263630]"
          >
            <div className="flex items-center justify-between gap-3">
              <SheetTitle className="font-bold">{title}</SheetTitle>
              <SheetClose
                type="button"
                aria-label={t.closeFilters}
                className="grid size-11 place-items-center rounded-xl hover:bg-[#eef6f2]"
              >
                <X size={20} aria-hidden="true" />
              </SheetClose>
            </div>
            <form action={action} className="grid gap-3 pt-3">
              {dealCategory && (
                <input type="hidden" name="category" value={dealCategory} />
              )}
              {[...parameters]
                .filter(([name]) => retained.includes(name))
                .map(([name, value]) => (
                  <input
                    key={name + "=" + value}
                    type="hidden"
                    name={name}
                    value={value}
                  />
                ))}
              <div className="grid grid-cols-2 gap-3">{fields}</div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="submit" className={submitClass}>
                  {submit}
                </button>
                {retained.includes("sort") && reset}
              </div>
            </form>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}
