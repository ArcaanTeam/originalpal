import Link from "next/link";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
import { ReferenceSelect } from "@/lib/presentation/ui/components/ui/reference-select";
import CategoryForm, { type CategoryOption } from "./CategoryForm";

interface Props {
  translations: Record<
    | "title"
    | "name"
    | "slug"
    | "parent"
    | "root"
    | "create"
    | "edit"
    | "assign"
    | "remove"
    | "category"
    | "product"
    | "select"
    | "empty"
    | "catalog",
    string
  >;
  categories: CategoryOption[];
  products: CategoryOption[];
  assignments: Record<string, string[]>;
  isSaving: boolean;
  onDelete: (id: string) => void;
  onCreate: (values: {
    name: string;
    slug: string;
    parentId: string | null;
  }) => Promise<boolean>;
  onAssignment: (values: {
    categoryId: string;
    productId: string;
    assigned: boolean;
  }) => void;
}

export default function AdminCategoriesUI({
  translations: t,
  categories,
  products,
  assignments,
  isSaving,
  onCreate,
  onDelete,
  onAssignment,
}: Props) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <Link
        href="/admin/products"
        className="w-fit text-sm font-semibold text-brand hover:underline"
      >
        {t.catalog}
      </Link>
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <CategoryForm
        translations={t}
        options={categories}
        submitLabel={t.create}
        isSaving={isSaving}
        onSubmit={onCreate}
      />

      {categories.length > 0 && products.length > 0 && (
        <form
          className="rounded-xl border bg-card p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const submitter = (event.nativeEvent as SubmitEvent).submitter;
            const values = new FormData(event.currentTarget);
            const categoryId = String(values.get("categoryId") ?? "");
            const productId = String(values.get("productId") ?? "");
            const category = categories.find((item) => item.id === categoryId);
            const product = products.find((item) => item.id === productId);
            if (!category || !product || !submitter) return;
            const assigned = submitter.getAttribute("value") === "assign";
            if (
              !assigned &&
              !window.confirm(
                `محصول «${product.label}» از دستهٔ «${category.label}» خارج شود؟ خود محصول حذف نمی‌شود.`,
              )
            )
              return;
            onAssignment({ categoryId, productId, assigned });
          }}
        >
          <fieldset disabled={isSaving} className="grid gap-4 sm:grid-cols-2">
            <ReferenceSelect
              label={t.category}
              name="categoryId"
              required
              disabled={isSaving}
              placeholder={t.select}
              options={categories.map(({ id, label }) => ({
                value: id,
                label,
              }))}
            />
            <ReferenceSelect
              label={t.product}
              name="productId"
              required
              disabled={isSaving}
              placeholder={t.select}
              options={products.map(({ id, label }) => ({
                value: id,
                label,
              }))}
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" value="assign" className="min-h-11">
                {t.assign}
              </Button>
              <Button
                type="submit"
                value="remove"
                variant="outline"
                className="min-h-11"
              >
                {t.remove}
              </Button>
            </div>
          </fieldset>
        </form>
      )}

      <CollectionTable
        label={t.title}
        empty={t.empty}
        columns={[
          { key: "category", label: t.title, searchable: true, sortable: true },
          {
            key: "products",
            label: "محصولات",
            searchable: true,
            sortable: true,
          },
          { key: "edit", label: t.edit },
        ]}
        rows={categories.map(({ id, label }) => ({
          id,
          values: {
            category: label,
            products: (assignments[id] ?? []).join("، "),
          },
          cells: {
            edit: (
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/categories/${encodeURIComponent(id)}/edit`}
                  className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap text-brand hover:underline"
                >
                  {t.edit}
                  <span className="sr-only"> {label}</span>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => {
                    if (
                      window.confirm(
                        `دسته‌بندی «${label}» حذف شود؟ محصولات آن حذف نمی‌شوند.`,
                      )
                    )
                      onDelete(id);
                  }}
                >
                  حذف دسته
                </Button>
              </div>
            ),
          },
        }))}
      />
    </main>
  );
}
