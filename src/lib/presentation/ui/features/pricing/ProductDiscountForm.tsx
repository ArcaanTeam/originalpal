"use client";

import { useActionState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";

export interface DiscountFormValues {
  mode: "percent" | "fixed";
  value: string;
  maxDiscountToman: string;
  startsAt: string;
  endsAt: string;
}

export default function ProductDiscountForm({
  change,
  initial,
}: {
  change(previous: string, form: FormData): Promise<string>;
  initial: DiscountFormValues | null;
}) {
  const [error, action, pending] = useActionState(change, "");
  const inputStyle = "min-h-11 rounded-lg border bg-field px-3";

  return (
    <form action={action} className="rounded-xl border bg-card p-4">
      <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1">
          نوع تخفیف
          <select
            name="mode"
            defaultValue={initial?.mode ?? "percent"}
            className={inputStyle}
          >
            <option value="percent">درصدی</option>
            <option value="fixed">مبلغ ثابت (تومان)</option>
          </select>
        </label>
        <label className="grid gap-1">
          مقدار
          <input
            required
            name="value"
            inputMode="numeric"
            maxLength={16}
            defaultValue={initial?.value}
            className={inputStyle}
          />
        </label>
        <label className="grid gap-1">
          سقف تخفیف هر واحد (تومان)
          <input
            name="maxDiscountToman"
            inputMode="numeric"
            maxLength={16}
            defaultValue={initial?.maxDiscountToman}
            className={inputStyle}
          />
        </label>
        <label className="grid gap-1">
          شروع (UTC)
          <input
            name="startsAt"
            type="datetime-local"
            dir="ltr"
            defaultValue={initial?.startsAt}
            className={inputStyle}
          />
        </label>
        <label className="grid gap-1">
          پایان (UTC)
          <input
            name="endsAt"
            type="datetime-local"
            dir="ltr"
            defaultValue={initial?.endsAt}
            className={inputStyle}
          />
        </label>
        {error && (
          <p role="alert" className="text-destructive sm:col-span-2">
            {error}
          </p>
        )}
        <div className="flex gap-3 sm:col-span-2">
          <Button type="submit" name="operation" value="save">
            ذخیره تخفیف
          </Button>
          {initial && (
            <Button
              type="submit"
              name="operation"
              value="remove"
              variant="outline"
              formNoValidate
            >
              حذف تخفیف
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
