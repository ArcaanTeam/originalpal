import Link from "next/link";
import type { ComponentProps } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { Badge } from "@/lib/presentation/ui/components/ui/badge";
import {
  Button,
  buttonVariants,
} from "@/lib/presentation/ui/components/ui/button";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import { Textarea } from "@/lib/presentation/ui/components/ui/textarea";

export interface AdminProductRowView {
  id: string;
  name: string;
  sku: string;
  slug: string;
  price: string;
  rawPrice: number;
  statusKey: string;
  status: string;
  editHref: string;
}

export interface AdminProductsUIProps {
  translations: Record<
    | "title"
    | "create"
    | "edit"
    | "name"
    | "sku"
    | "slug"
    | "price"
    | "status"
    | "loading"
    | "empty"
    | "manageCategories"
    | "manageReviews"
    | "inventory"
    | "loadError"
    | "retry",
    string
  >;
  rows: AdminProductRowView[];
  statusOptions: { value: string; label: string }[];
  remote?: ComponentProps<typeof CollectionTable>["remote"];
  succeed: boolean | null;
  onClickRetry: () => void;
}

export default function AdminProductsUI({
  translations: t,
  rows,
  remote,
  statusOptions,
  succeed,
  onClickRetry,
}: AdminProductsUIProps) {
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            محصولات را پیدا کنید و اطلاعات، مدل‌ها و وضعیت انتشار را مدیریت
            کنید.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className={buttonVariants({ className: "min-h-11" })}
        >
          <Plus aria-hidden="true" /> {t.create}
        </Link>
      </header>
      <details className="rounded-xl border bg-card px-4">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm font-semibold">
          ابزارهای کاتالوگ <ChevronDown aria-hidden="true" className="size-4" />
        </summary>
        <nav
          aria-label="ابزارهای کاتالوگ"
          className="flex flex-wrap gap-2 pb-3"
        >
          {[
            ["/admin/inventory", t.inventory],
            ["/admin/categories", t.manageCategories],
            ["/admin/brands", "برندها"],
            ["/admin/attributes", "ویژگی‌ها"],
            ["/admin/reviews", t.manageReviews],
            ["/admin/coupons", "کوپن‌های تخفیف"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={buttonVariants({
                variant: "outline",
                className: "min-h-11",
              })}
            >
              {label}
            </Link>
          ))}
        </nav>
      </details>
      {succeed === null && <p role="status">{t.loading}</p>}
      {succeed === false && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
          <p role="alert">{t.loadError}</p>
          <Button variant="outline" onClick={onClickRetry}>
            {t.retry}
          </Button>
        </div>
      )}
      {succeed && (
        <CollectionTable
          label={t.title}
          empty={t.empty}
          remote={remote}
          columns={[
            { key: "name", label: t.name, sortable: true, searchable: true },
            { key: "sku", label: t.sku, sortable: true, searchable: true },
            { key: "slug", label: t.slug, searchable: true, hidden: true },
            { key: "price_toman", label: t.price, sortable: true },
            {
              key: "status",
              label: t.status,
              sortable: true,
              options: statusOptions,
            },
            { key: "edit", label: t.edit },
          ]}
          rows={rows.map((row) => ({
            id: row.id,
            values: {
              name: row.name,
              sku: row.sku,
              slug: row.slug,
              price_toman: row.rawPrice,
              status: row.statusKey,
            },
            cells: {
              name: (
                <div className="min-w-36">
                  <h2>
                    <Link
                      href={row.editHref}
                      className="font-semibold text-brand hover:underline"
                    >
                      {row.name}
                    </Link>
                  </h2>
                  <bdi className="text-xs text-muted-foreground">
                    {row.slug}
                  </bdi>
                </div>
              ),
              sku: <bdi>{row.sku}</bdi>,
              price_toman: row.price,
              status: (
                <Badge
                  variant={
                    row.statusKey === "Archived" ? "outline" : "secondary"
                  }
                  className={
                    row.statusKey === "Published"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : row.statusKey === "Draft"
                        ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                        : undefined
                  }
                >
                  {row.status}
                </Badge>
              ),
              edit: (
                <Link
                  href={row.editHref}
                  className={buttonVariants({
                    variant: "outline",
                    className: "min-h-11",
                  })}
                >
                  {t.edit}
                  <span className="sr-only"> {row.name}</span>
                </Link>
              ),
            },
          }))}
        />
      )}
    </>
  );
}

export interface ProductFormView {
  name: string;
  sku: string;
  slug: string;
  price: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  status: string;
}

export interface ProductFormUIProps {
  translations: Record<
    | "name"
    | "status"
    | "sku"
    | "slug"
    | "slugHint"
    | "price"
    | "description"
    | "imageUrl"
    | "imageAlt"
    | "imageHelp"
    | "previewLink"
    | "saving"
    | "back",
    string
  >;
  title: string;
  saveLabel: string;
  previewHref?: string;
  discountHref?: string;
  catalogHref?: string;
  seoHref?: string;
  initialValues?: ProductFormView;
  statusOptions?: ReadonlyArray<{ value: string; label: string }>;
  isSaving: boolean;
  error: string | null;
  onSubmit: (values: ProductFormView) => void;
}

export function ProductFormUI({
  translations: t,
  title,
  saveLabel,
  previewHref,
  discountHref,
  seoHref,
  catalogHref,
  initialValues,
  statusOptions,
  isSaving,
  error,
  onSubmit,
}: ProductFormUIProps) {
  return (
    <>
      <Link
        href="/admin/products"
        className="w-fit text-sm font-semibold text-brand underline-offset-4 hover:underline"
      >
        {t.back}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {initialValues && (
          <p className="basis-full text-sm text-muted-foreground">
            {initialValues.name} · <bdi>{initialValues.sku}</bdi>
          </p>
        )}
        {catalogHref && (
          <Link
            href={catalogHref}
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            جزئیات کاتالوگ
          </Link>
        )}
        {seoHref && (
          <Link
            href={seoHref}
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            تنظیمات جست‌وجو
          </Link>
        )}
        {discountHref && (
          <Link
            href={discountHref}
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            مدیریت تخفیف
          </Link>
        )}
        {previewHref && (
          <Link
            href={previewHref}
            target="_blank"
            rel="noopener"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            {t.previewLink}
          </Link>
        )}
      </div>
      {!initialValues && (
        <p className="text-sm text-muted-foreground">
          ابتدا پیش‌نویس را ذخیره کنید تا بتوانید مدل‌ها، گالری و وضعیت انتشار
          را تنظیم کنید.
        </p>
      )}
      <form
        className="max-w-3xl rounded-xl border bg-card p-4 md:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          onSubmit({
            name: String(fields.get("name") ?? ""),
            sku: String(fields.get("sku") ?? ""),
            slug: String(fields.get("slug") ?? ""),
            price: String(fields.get("price") ?? ""),
            description: String(fields.get("description") ?? ""),
            imageUrl: String(fields.get("imageUrl") ?? ""),
            imageAlt: String(fields.get("imageAlt") ?? ""),
            status: String(fields.get("status") ?? "Draft"),
          });
        }}
      >
        <fieldset disabled={isSaving} className="grid gap-5 sm:grid-cols-2">
          <h2 className="border-b pb-3 font-semibold sm:col-span-2">
            اطلاعات پایه
          </h2>
          <label className="grid gap-2 text-sm font-medium sm:col-span-2">
            {t.name}
            <Input
              name="name"
              defaultValue={initialValues?.name}
              required
              maxLength={200}
              className="min-h-11"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            {t.sku}
            <Input
              name="sku"
              defaultValue={initialValues?.sku}
              dir="ltr"
              required
              maxLength={80}
              className="min-h-11"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            {t.price}
            <Input
              name="price"
              defaultValue={initialValues?.price}
              inputMode="numeric"
              dir="ltr"
              required
              className="min-h-11"
            />
          </label>
          <div className="grid gap-2 sm:col-span-2">
            <label htmlFor="product-slug" className="text-sm font-medium">
              {t.slug}
            </label>
            <Input
              id="product-slug"
              name="slug"
              defaultValue={initialValues?.slug}
              dir="ltr"
              required
              maxLength={160}
              aria-describedby="product-slug-hint"
              className="min-h-11"
            />
            <p id="product-slug-hint" className="text-xs text-muted-foreground">
              {t.slugHint}
            </p>
          </div>
          <label className="grid gap-2 text-sm font-medium sm:col-span-2">
            {t.description}
            <Textarea
              name="description"
              defaultValue={initialValues?.description}
              rows={5}
              maxLength={20000}
            />
          </label>
          <div className="grid gap-4 rounded-lg border p-4 sm:col-span-2">
            <h2 className="font-semibold">تصویر اصلی</h2>
            <div className="grid gap-2">
              <label
                htmlFor="product-image-url"
                className="text-sm font-medium"
              >
                {t.imageUrl}
              </label>
              <Input
                id="product-image-url"
                name="imageUrl"
                type="url"
                dir="ltr"
                defaultValue={initialValues?.imageUrl}
                maxLength={2048}
                aria-describedby="product-image-help"
                className="min-h-11"
              />
            </div>
            <label className="grid gap-2 text-sm font-medium">
              {t.imageAlt}
              <Input
                name="imageAlt"
                defaultValue={initialValues?.imageAlt}
                maxLength={300}
                aria-describedby="product-image-help"
                className="min-h-11"
              />
            </label>
            <p
              id="product-image-help"
              className="text-xs text-muted-foreground"
            >
              {t.imageHelp}
            </p>
          </div>
          {statusOptions && (
            <div className="grid gap-2 rounded-lg border p-4 sm:col-span-2">
              <h2 className="font-semibold">انتشار</h2>
              <label htmlFor="product-status" className="text-sm font-medium">
                {t.status}
              </label>
              <select
                id="product-status"
                name="status"
                aria-describedby="product-status-help"
                defaultValue={initialValues?.status}
                className="min-h-11 w-full rounded-md border bg-field px-3 text-sm"
              >
                {statusOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <p
                id="product-status-help"
                className="text-xs text-muted-foreground"
              >
                محصول منتشرشده در فروشگاه نمایش داده می‌شود. پیش‌نویس و محصول
                بایگانی‌شده خصوصی هستند.
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive sm:col-span-2">
              {error}
            </p>
          )}
          <Button type="submit" className="min-h-11 justify-self-start">
            {isSaving ? t.saving : saveLabel}
          </Button>
        </fieldset>
      </form>
    </>
  );
}
