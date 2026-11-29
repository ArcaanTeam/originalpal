"use client";

import { useActionState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";

type Option = { id: string; name: string };
export interface CouponFields {
  id: string;
  label: string;
  code: string | null;
  applyMode: "code" | "automatic";
  type: "fixed" | "percent" | "free_shipping";
  value: number;
  minOrderToman: number;
  maxDiscountToman: number | null;
  totalLimit: number | null;
  customerLimit: number | null;
  startsAt: string;
  endsAt: string;
  active: boolean;
  productIds: string[];
  categoryIds: string[];
}

const fields = [
  ["label", "عنوان"],
  ["code", "کد تخفیف"],
  ["value", "مقدار (برای ارسال رایگان خالی بگذارید)"],
  ["minOrderToman", "حداقل سفارش (تومان)"],
  ["maxDiscountToman", "سقف تخفیف (تومان)"],
  ["totalLimit", "حداکثر دفعات استفاده"],
  ["customerLimit", "حداکثر استفاده برای هر مشتری"],
] as const;

export default function CouponForm({
  initial,
  products,
  categories,
  change,
}: {
  initial?: CouponFields;
  products: Option[];
  categories: Option[];
  change(previous: string, form: FormData): Promise<string>;
}) {
  const [error, action, pending] = useActionState(change, "");
  const style = "min-h-11 rounded-lg border bg-field px-3";
  return (
    <form action={action} className="rounded-xl border bg-card p-4">
      <input type="hidden" name="id" value={initial?.id ?? ""} />
      <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1">
          روش اعمال
          <select
            name="applyMode"
            defaultValue={initial?.applyMode ?? "code"}
            className={style}
          >
            <option value="code">کد دستی</option>
            <option value="automatic">خودکار</option>
          </select>
        </label>
        <label className="grid gap-1">
          نوع
          <select
            name="type"
            defaultValue={initial?.type ?? "percent"}
            className={style}
          >
            <option value="percent">درصدی</option>
            <option value="fixed">مبلغ ثابت</option>
            <option value="free_shipping">ارسال رایگان</option>
          </select>
        </label>
        {fields.map(([name, label]) => (
          <label key={name} className="grid gap-1">
            {label}
            <input
              name={name}
              required={name === "label"}
              className={style}
              defaultValue={
                name === "value" && initial?.type === "free_shipping"
                  ? ""
                  : (initial?.[name] ?? "")
              }
              inputMode={
                name === "code" || name === "label" ? "text" : "numeric"
              }
            />
          </label>
        ))}
        {(
          [
            ["startsAt", "شروع (UTC)"],
            ["endsAt", "پایان (UTC)"],
          ] as const
        ).map(([name, label]) => (
          <label key={name} className="grid gap-1">
            {label}
            <input
              name={name}
              type="datetime-local"
              defaultValue={initial?.[name]}
              className={style}
              dir="ltr"
            />
          </label>
        ))}
        <label className="grid gap-1">
          محصولات مشمول
          <select
            name="productIds"
            multiple
            defaultValue={initial?.productIds ?? []}
            className={style}
          >
            {products.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          دسته‌بندی‌های مشمول
          <select
            name="categoryIds"
            multiple
            defaultValue={initial?.categoryIds ?? []}
            className={style}
          >
            {categories.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-muted-foreground sm:col-span-2">
          با خالی گذاشتن هر دو فهرست، کوپن برای همهٔ محصولات اعمال می‌شود.
        </p>
        <label className="flex items-center gap-2 sm:col-span-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={initial?.active}
          />{" "}
          فعال
        </label>
        {error && (
          <p role="alert" className="text-destructive sm:col-span-2">
            {error}
          </p>
        )}
        <Button type="submit" className="w-fit">
          ذخیره کوپن
        </Button>
      </fieldset>
    </form>
  );
}
