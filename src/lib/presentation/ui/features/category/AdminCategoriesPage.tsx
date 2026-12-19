"use client";

import { useState } from "react";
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
  const [notice, setNotice] = useState<{ ok: boolean; message: string }>();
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

  const productOptions = products.products.map(
    ({ id, name, sku, display_id }) => ({
      id,
      label: [
        display_id?.toLocaleString("fa-IR", { useGrouping: false }),
        name,
        sku,
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  );
  const productNames = new Map(
    productOptions.map(({ id, label }) => [id, label]),
  );
  const assignments: Record<string, string[]> = {};
  const assignedProductIds: Record<string, string[]> = {};
  for (const { categoryId, productId } of data.assignments) {
    (assignedProductIds[categoryId] ??= []).push(productId);
    const label = productNames.get(productId);
    if (label) (assignments[categoryId] ??= []).push(label);
  }

  async function persist(command: CategoryCommand) {
    try {
      await save(command);
      setNotice({
        ok: true,
        message:
          "delete" in command
            ? "دسته‌بندی حذف شد."
            : "تغییرات دسته‌بندی ذخیره شد.",
      });
      return true;
    } catch {
      setNotice({ ok: false, message: "تغییرات دسته‌بندی ثبت نشد." });
      return false;
    }
  }

  return (
    <>
      {notice && (
        <p
          role={notice.ok ? "status" : "alert"}
          className="mb-4 rounded-lg border bg-card p-3"
        >
          {notice.message}
        </p>
      )}
      <AdminCategoriesUI
        translations={labels}
        categories={toCategoryOptions(data.categories)}
        products={productOptions}
        assignments={assignments}
        assignedProductIds={assignedProductIds}
        isSaving={saving}
        onCreate={persist}
        onDelete={(id) => void persist({ id, delete: true })}
        onAssignment={(input) => void persist(input)}
      />
    </>
  );
}
