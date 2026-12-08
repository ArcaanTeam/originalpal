"use client";

import useAdminCategories, {
  type CategoryCommand,
} from "@/lib/presentation/data/feature/category/useAdminCategories";
import useGetAdminProducts from "@/lib/presentation/data/feature/product/useGetAdminProducts";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminCategoriesUI from "./AdminCategoriesUI";
import toCategoryOptions from "./toCategoryOptions";

const labels = getDictionary().category;

export default function AdminCategoriesPage() {
  const { data, failed, retry, save, saving } = useAdminCategories();
  const products = useGetAdminProducts();
  if (failed || products.succeed === false)
    return (
      <div className="mx-auto flex w-full max-w-6xl items-center gap-4">
        <p role="alert">{labels.loadError}</p>
        <Button
          variant="outline"
          onClick={() => {
            if (failed) retry();
            if (products.succeed === false) products.retry();
          }}
        >
          {labels.retry}
        </Button>
      </div>
    );
  if (!data || products.succeed === null)
    return <LoadingIndicator label={labels.loading} />;

  const productOptions = products.products.map(({ id, name, sku }) => ({
    id,
    label: `${name} · ${sku}`,
  }));
  const productNames = new Map(
    productOptions.map(({ id, label }) => [id, label]),
  );
  const assignments: Record<string, string[]> = {};
  for (const { categoryId, productId } of data.assignments) {
    const label = productNames.get(productId);
    if (label) (assignments[categoryId] ??= []).push(label);
  }

  async function persist(command: CategoryCommand) {
    try {
      await save(command);
      return true;
    } catch {
      return false;
    }
  }

  return (
    <AdminCategoriesUI
      translations={labels}
      categories={toCategoryOptions(data.categories)}
      products={productOptions}
      assignments={assignments}
      isSaving={saving}
      onCreate={persist}
      onAssignment={(input) => void persist(input)}
    />
  );
}
