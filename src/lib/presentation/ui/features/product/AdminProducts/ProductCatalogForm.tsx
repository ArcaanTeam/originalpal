"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type {
  CatalogBrand,
  CatalogProductDetails,
} from "@/lib/application/port/productCatalogDetails";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";

function replaceRow<T>(rows: T[], index: number, patch: Partial<T>) {
  return rows.map((row, position) =>
    position === index ? { ...row, ...patch } : row,
  );
}

export default function ProductCatalogForm({
  initial,
  brands,
  change,
}: {
  initial: CatalogProductDetails;
  brands: CatalogBrand[];
  change(previous: string, form: FormData): Promise<string>;
}) {
  const [message, action, pending] = useActionState(change, "");
  return (
    <div className="space-y-3">
      {message && <p role="status">{message}</p>}
      <CatalogFields
        key={initial.updatedAt}
        initial={initial}
        brands={brands}
        action={action}
        pending={pending}
      />
    </div>
  );
}

function CatalogFields({
  initial,
  brands,
  action,
  pending,
}: {
  initial: CatalogProductDetails;
  brands: CatalogBrand[];
  action(form: FormData): void;
  pending: boolean;
}) {
  const [details, setDetails] = useState(initial);
  const { gallery, specifications, variants } = details;
  const panel = "space-y-4 rounded-xl border bg-card p-4";
  function update<K extends keyof CatalogProductDetails>(
    key: K,
    value: CatalogProductDetails[K],
  ) {
    setDetails((old) => ({ ...old, [key]: value }));
  }
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="details" value={JSON.stringify(details)} />
      <fieldset disabled={pending} className="min-w-0 space-y-5">
        <section className={panel} aria-labelledby="catalog-brand">
          <h2 id="catalog-brand" className="font-bold">
            برند
          </h2>
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1">
              برند محصول
              <select
                value={details.brandSlug}
                onChange={(e) => update("brandSlug", e.target.value)}
                className="min-h-11 rounded-lg border bg-field px-3"
              >
                <option value="">بدون برند</option>
                {brands.map(({ slug, name }) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <Link
              href="/admin/brands"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
            >
              مدیریت برندها
            </Link>
          </div>
        </section>

        <section className={panel} aria-labelledby="catalog-gallery">
          <h2 id="catalog-gallery" className="font-bold">
            گالری تصاویر
          </h2>
          {gallery.map(({ url, alt }, index) => (
            <div
              key={index}
              className="grid items-end gap-3 rounded-lg border p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
            >
              <label className="grid min-w-0 gap-1 text-sm">
                نشانی تصویر
                <Input
                  dir="ltr"
                  required
                  value={url}
                  maxLength={2048}
                  onChange={(e) =>
                    update(
                      "gallery",
                      replaceRow(gallery, index, { url: e.target.value }),
                    )
                  }
                />
              </label>
              <label className="grid min-w-0 gap-1 text-sm">
                متن جایگزین
                <Input
                  required
                  value={alt}
                  maxLength={300}
                  onChange={(e) =>
                    update(
                      "gallery",
                      replaceRow(gallery, index, { alt: e.target.value }),
                    )
                  }
                />
              </label>
              <div className="flex flex-wrap gap-1">
                <Button
                  type="button"
                  variant="outline"
                  aria-label="انتقال تصویر به بالا"
                  disabled={index === 0}
                  onClick={() => {
                    const ordered = [...gallery];
                    [ordered[index - 1], ordered[index]] = [
                      ordered[index],
                      ordered[index - 1],
                    ];
                    update("gallery", ordered);
                  }}
                >
                  بالا
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    update(
                      "gallery",
                      gallery.filter((_, position) => position !== index),
                    )
                  }
                >
                  حذف تصویر
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            disabled={gallery.length >= 16}
            onClick={() =>
              update("gallery", [...gallery, { url: "", alt: "" }])
            }
          >
            افزودن تصویر
          </Button>
        </section>

        <section className={panel} aria-labelledby="catalog-attributes">
          <h2 id="catalog-attributes" className="font-bold">
            ویژگی‌های محصول
          </h2>
          {specifications.map(({ key, label, value, filterable }, index) => (
            <div
              key={index}
              className="grid items-end gap-3 rounded-lg border p-3 sm:grid-cols-2 xl:grid-cols-3"
            >
              <label className="grid min-w-0 gap-1 text-sm">
                شناسه ویژگی
                <Input
                  dir="ltr"
                  required
                  value={key}
                  maxLength={80}
                  onChange={(e) =>
                    update(
                      "specifications",
                      replaceRow(specifications, index, {
                        key: e.target.value,
                      }),
                    )
                  }
                />
              </label>
              <label className="grid min-w-0 gap-1 text-sm">
                عنوان ویژگی
                <Input
                  required
                  value={label}
                  maxLength={120}
                  onChange={(e) =>
                    update(
                      "specifications",
                      replaceRow(specifications, index, {
                        label: e.target.value,
                      }),
                    )
                  }
                />
              </label>
              <label className="grid min-w-0 gap-1 text-sm">
                مقدار ویژگی
                <Input
                  required
                  value={value}
                  maxLength={300}
                  onChange={(e) =>
                    update(
                      "specifications",
                      replaceRow(specifications, index, {
                        value: e.target.value,
                      }),
                    )
                  }
                />
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={filterable}
                  onChange={(e) =>
                    update(
                      "specifications",
                      replaceRow(specifications, index, {
                        filterable: e.target.checked,
                      }),
                    )
                  }
                />
                در فیلترهای فروشگاه نمایش داده شود
              </label>
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                onClick={() =>
                  update(
                    "specifications",
                    specifications.filter((_, position) => position !== index),
                  )
                }
              >
                حذف ویژگی
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            disabled={specifications.length >= 40}
            onClick={() =>
              update("specifications", [
                ...specifications,
                { key: "", label: "", value: "", filterable: false },
              ])
            }
          >
            افزودن ویژگی
          </Button>
        </section>

        <section className={panel} aria-labelledby="catalog-variants">
          <h2 id="catalog-variants" className="font-bold">
            مدل‌ها و قیمت‌ها
          </h2>
          <p className="text-sm text-muted-foreground">
            مدل پایه در فرم اصلی محصول تنظیم می‌شود. موجودی هر مدل را در صفحه
            موجودی انبار ثبت کنید.
          </p>
          {variants.map(({ id, sku, optionLabel, priceToman }, index) => (
            <div
              key={id ?? index}
              className="grid items-end gap-3 rounded-lg border p-3 sm:grid-cols-2 xl:grid-cols-3"
            >
              <label className="grid min-w-0 gap-1 text-sm">
                کد مدل
                <Input
                  dir="ltr"
                  required
                  value={sku}
                  maxLength={80}
                  onChange={(e) =>
                    update(
                      "variants",
                      replaceRow(variants, index, { sku: e.target.value }),
                    )
                  }
                />
              </label>
              <label className="grid min-w-0 gap-1 text-sm">
                نام مدل
                <Input
                  required
                  value={optionLabel}
                  maxLength={120}
                  onChange={(e) =>
                    update(
                      "variants",
                      replaceRow(variants, index, {
                        optionLabel: e.target.value,
                      }),
                    )
                  }
                />
              </label>
              <label className="grid min-w-0 gap-1 text-sm">
                قیمت مدل (تومان)
                <Input
                  dir="ltr"
                  type="number"
                  min={0}
                  required
                  value={Number.isNaN(priceToman) ? "" : priceToman}
                  onChange={(e) =>
                    update(
                      "variants",
                      replaceRow(variants, index, {
                        priceToman: e.target.valueAsNumber,
                      }),
                    )
                  }
                />
              </label>
              {!id && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-fit"
                  onClick={() =>
                    update(
                      "variants",
                      variants.filter((_, position) => position !== index),
                    )
                  }
                >
                  حذف مدل جدید
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            disabled={variants.length >= 50}
            onClick={() =>
              update("variants", [
                ...variants,
                { sku: "", optionLabel: "", priceToman: 0 },
              ])
            }
          >
            افزودن مدل
          </Button>
        </section>

        <Button type="submit" className="min-h-11">
          {pending ? "در حال ذخیره…" : "ذخیره جزئیات کاتالوگ"}
        </Button>
      </fieldset>
    </form>
  );
}
