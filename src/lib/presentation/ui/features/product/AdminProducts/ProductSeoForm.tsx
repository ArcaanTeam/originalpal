"use client";

import { useActionState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";

export default function ProductSeoForm({
  initial,
  change,
}: {
  initial: { title: string; description: string; noindex: boolean };
  change(previous: string, form: FormData): Promise<string>;
}) {
  const [error, action, pending] = useActionState(change, "");
  return (
    <form action={action} className="rounded-xl border bg-card p-4">
      <fieldset disabled={pending} className="grid gap-4">
        <label className="grid gap-2">
          عنوان نتیجهٔ جست‌وجو
          <input
            name="title"
            defaultValue={initial.title}
            maxLength={120}
            className="min-h-11 rounded-lg border bg-field px-3"
          />
        </label>
        <label className="grid gap-2">
          توضیحات نتیجهٔ جست‌وجو
          <textarea
            name="description"
            defaultValue={initial.description}
            maxLength={320}
            rows={3}
            className="rounded-lg border bg-field p-3"
          />
        </label>
        <p className="text-sm text-muted-foreground">
          اگر عنوان یا توضیحات را خالی بگذارید، اطلاعات محصول استفاده می‌شود.
        </p>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="noindex"
            defaultChecked={initial.noindex}
          />{" "}
          پنهان کردن از نتایج جست‌وجو
        </label>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-fit">
          ذخیره تنظیمات
        </Button>
      </fieldset>
    </form>
  );
}
