"use client";

import { useActionState } from "react";
import type { CatalogBrand } from "@/lib/application/port/productCatalogDetails";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";

export default function CatalogBrandForm({
  brand,
  change,
}: {
  brand?: CatalogBrand;
  change(previous: string, form: FormData): Promise<string>;
}) {
  const [message, action, pending] = useActionState(change, "");
  return (
    <form action={action} className="space-y-3 rounded-xl border bg-card p-4">
      <h2 className="font-bold">{brand?.name ?? "برند جدید"}</h2>
      <fieldset
        disabled={pending}
        className="grid min-w-0 items-end gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <label className="grid gap-1 text-sm">
          نشانی برند (انگلیسی)
          <Input
            name="slug"
            dir="ltr"
            required
            maxLength={80}
            pattern="[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*"
            placeholder="soundcore"
            defaultValue={brand?.slug}
            readOnly={Boolean(brand)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          نام برند
          <Input
            name="name"
            required
            maxLength={120}
            defaultValue={brand?.name}
          />
        </label>
        <label className="grid gap-1 text-sm">
          ترتیب نمایش در صفحه اصلی
          <Input
            name="featuredPosition"
            type="number"
            min={0}
            max={10000}
            defaultValue={brand?.featuredPosition ?? ""}
          />
        </label>
        <Button type="submit" className="min-h-11">
          ذخیره برند
        </Button>
        {brand && (
          <Button
            type="submit"
            name="intent"
            value="delete"
            variant="outline"
            onClick={(event) => {
              if (!window.confirm(`برند «${brand.name}» حذف شود؟`))
                event.preventDefault();
            }}
          >
            حذف برند
          </Button>
        )}
      </fieldset>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
