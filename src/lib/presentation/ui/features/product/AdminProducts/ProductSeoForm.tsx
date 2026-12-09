"use client";

import { useActionState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import { Textarea } from "@/lib/presentation/ui/components/ui/textarea";

export default function ProductSeoForm({
  initial,
  change,
  slug,
}: {
  slug: string;
  initial: {
    title: string;
    description: string;
    noindex: boolean;
    heading: string;
    pageTitle: string;
    coverTitle: string;
    synonyms: string;
    tags: string;
  };
  change(previous: string, form: FormData): Promise<string>;
}) {
  const [message, action, pending] = useActionState(change, "");
  return (
    <form action={action} className="rounded-xl border bg-card p-4">
      <fieldset disabled={pending} className="grid gap-4">
        <p className="text-sm">
          نشانی محصول <bdi dir="ltr">/store/product/{slug}</bdi>. نشانی از بخش
          اطلاعات پایه تغییر می‌کند.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["heading", "تیتر اصلی صفحه (H1)", 200],
              ["pageTitle", "عنوان برگهٔ مرورگر", 120],
              ["coverTitle", "عنوان تصویر اصلی (title)", 200],
              ["synonyms", "مترادف‌های جست‌وجو", 500],
              ["tags", "برچسب‌های محصول", 500],
            ] as const
          ).map(([name, label, max]) => (
            <label key={name} className="grid gap-2">
              {label}
              <Input name={name} defaultValue={initial[name]} maxLength={max} />
            </label>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          برچسب‌ها و مترادف‌ها را با ویرگول جدا کنید. این عبارت‌ها در جست‌وجوی
          فروشگاه قابل یافتن‌اند.
        </p>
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
          <Textarea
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
        {message && <p role="status">{message}</p>}
        <Button type="submit" className="w-fit">
          ذخیره تنظیمات
        </Button>
      </fieldset>
    </form>
  );
}
