import Link from "next/link";
import { Plus } from "lucide-react";
import {
  Button,
  buttonVariants,
} from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import { Textarea } from "@/lib/presentation/ui/components/ui/textarea";

export interface AdminProductRowView {
  id: string;
  name: string;
  sku: string;
  slug: string;
  price: string;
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
  filters: {
    query: string;
    status: string;
    statusOptions: { value: string; label: string }[];
    setQuery(value: string): void;
    setStatus(value: string): void;
  };
  succeed: boolean | null;
  onClickRetry: () => void;
}

export default function AdminProductsUI({
  translations: t,
  rows,
  filters,
  succeed,
  onClickRetry,
}: AdminProductsUIProps) {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/inventory"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            {t.inventory}
          </Link>
          <Link
            href="/admin/categories"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            {t.manageCategories}
          </Link>
          <Link
            href="/admin/reviews"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            {t.manageReviews}
          </Link>
          <Link
            href="/admin/coupons"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11",
            })}
          >
            کوپن‌های تخفیف
          </Link>
          <Link
            href="/admin/products/new"
            className={buttonVariants({ className: "min-h-11" })}
          >
            <Plus aria-hidden="true" /> {t.create}
          </Link>
        </div>
      </header>
      {succeed && (
        <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
          <label className="grid min-w-0 flex-1 basis-56 gap-2 text-sm">
            جست‌وجوی محصولات
            <Input
              type="search"
              value={filters.query}
              onChange={(event) => filters.setQuery(event.target.value)}
              placeholder="نام، کد کالا یا نشانی محصول"
              className="min-h-11"
            />
          </label>
          <label className="grid gap-2 text-sm">
            {t.status}
            <select
              value={filters.status}
              onChange={(event) => filters.setStatus(event.target.value)}
              className="min-h-11 rounded-md border bg-field px-3"
            >
              <option value="">همه وضعیت‌ها</option>
              {filters.statusOptions.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {succeed === null && <p role="status">{t.loading}</p>}
      {succeed === false && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
          <p role="alert">{t.loadError}</p>
          <Button variant="outline" onClick={onClickRetry}>
            {t.retry}
          </Button>
        </div>
      )}
      {succeed && rows.length === 0 && (
        <p className="rounded-xl border border-dashed bg-card p-8 text-center text-muted-foreground">
          {filters.query.trim() || filters.status
            ? "محصولی با این فیلترها پیدا نشد."
            : t.empty}
        </p>
      )}
      {succeed && rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm max-md:hidden">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                {[t.name, t.sku, t.price, t.status, t.edit].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="px-4 py-3 text-start font-medium"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <th
                    scope="row"
                    className="px-4 py-3 text-start font-semibold"
                  >
                    {row.name}
                    <div className="text-xs font-normal text-muted-foreground">
                      <bdi dir="ltr">{row.slug}</bdi>
                    </div>
                  </th>
                  <td className="px-4 py-3">
                    <bdi dir="ltr">{row.sku}</bdi>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.price}</td>
                  <td className="px-4 py-3">{row.status}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={row.editHref}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      {t.edit}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y md:hidden">
            {rows.map((row) => (
              <li key={row.id} className="space-y-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-semibold">{row.name}</h2>
                  <span className="rounded-full bg-muted px-2 py-1 text-xs">
                    {row.status}
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <dt className="text-muted-foreground">{t.sku}</dt>
                  <dd>
                    <bdi dir="ltr">{row.sku}</bdi>
                  </dd>
                  <dt className="text-muted-foreground">{t.price}</dt>
                  <dd>{row.price}</dd>
                </dl>
                <Link
                  href={row.editHref}
                  className={buttonVariants({
                    variant: "outline",
                    className: "min-h-11",
                  })}
                >
                  {t.edit}
                </Link>
              </li>
            ))}
          </ul>
        </div>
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
            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor="product-status" className="text-sm font-medium">
                {t.status}
              </label>
              <select
                id="product-status"
                name="status"
                defaultValue={initialValues?.status}
                className="min-h-11 w-full rounded-md border bg-field px-3 text-sm"
              >
                {statusOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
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
