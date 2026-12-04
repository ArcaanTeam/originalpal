import Link from "next/link";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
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

const selectClass = "min-h-11 w-full rounded-md border bg-field px-3 text-sm";

export default function AdminCategoriesUI({
  translations: t,
  categories,
  products,
  assignments,
  isSaving,
  onCreate,
  onAssignment,
}: Props) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-8">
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
            onAssignment({
              categoryId: String(values.get("categoryId") ?? ""),
              productId: String(values.get("productId") ?? ""),
              assigned: submitter?.getAttribute("value") !== "remove",
            });
          }}
        >
          <fieldset disabled={isSaving} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm">
              {t.category}
              <select name="categoryId" required className={selectClass}>
                <option value="">{t.select}</option>
                {categories.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm">
              {t.product}
              <select name="productId" required className={selectClass}>
                <option value="">{t.select}</option>
                {products.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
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
              <Link
                href={`/admin/categories/${encodeURIComponent(id)}/edit`}
                className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap text-brand hover:underline"
              >
                {t.edit}
                <span className="sr-only"> {label}</span>
              </Link>
            ),
          },
        }))}
      />
    </main>
  );
}
