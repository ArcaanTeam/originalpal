"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import useAdminCategories from "@/lib/presentation/data/feature/category/useAdminCategories";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import CategoryForm from "./CategoryForm";
import toCategoryOptions from "./toCategoryOptions";

const labels = getDictionary().category;

export default function AdminCategoryEditPage({ id }: { id: string }) {
  const router = useRouter();
  const { data, failed, retry, save, saving } = useAdminCategories();
  const category = data?.categories.find((item) => item.id === id);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-8">
      <Link
        href="/admin/categories"
        className="inline-flex min-h-11 w-fit items-center font-semibold text-brand hover:underline"
      >
        {labels.back}
      </Link>
      <h1 className="text-2xl font-bold">{labels.edit}</h1>
      {failed ? (
        <div className="flex items-center gap-4">
          <p role="alert">{labels.loadError}</p>
          <Button variant="outline" onClick={retry}>
            {labels.retry}
          </Button>
        </div>
      ) : !data ? (
        <p role="status">{labels.loading}</p>
      ) : !category ? (
        <p role="alert">{labels.notFound}</p>
      ) : (
        <CategoryForm
          key={id}
          translations={labels}
          options={toCategoryOptions(data.categories, category.path)}
          initialValues={category}
          submitLabel={labels.save}
          isSaving={saving}
          onSubmit={async (fields) => {
            try {
              await save({ ...fields, id });
            } catch {
              return false;
            }
            router.push("/admin/categories");
            return true;
          }}
        />
      )}
    </main>
  );
}
