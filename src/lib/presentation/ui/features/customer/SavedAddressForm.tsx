"use client";

import { useActionState } from "react";
import type { ShippingAddressSnapshot } from "@/lib/domain/order/order";

const fields = [
  ["label", "عنوان نشانی", 80],
  ["recipient", "نام گیرنده", 120],
  ["mobile", "شماره همراه", 11],
  ["province", "استان", 80],
  ["city", "شهر", 80],
  ["postalCode", "کد پستی", 10],
  ["addressLine", "نشانی", 500],
] as const;

export default function SavedAddressForm({
  save,
  entry,
}: {
  save(previous: string, form: FormData): Promise<string>;
  entry?: {
    id: string;
    label: string;
    isDefault: boolean;
    address: ShippingAddressSnapshot;
  };
}) {
  const [error, action, pending] = useActionState(save, "");
  const initial = entry ? { label: entry.label, ...entry.address } : undefined;
  return (
    <form
      action={action}
      className="rounded-xl border border-[#eeece7] bg-white p-4"
    >
      <input type="hidden" name="id" value={entry?.id ?? ""} />
      <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
        {fields.map(([name, title, maxLength]) => (
          <label key={name} className="grid gap-1 text-sm">
            {title}
            <input
              name={name}
              required
              maxLength={maxLength}
              defaultValue={initial?.[name]}
              className="min-h-11 rounded-lg border px-3"
            />
          </label>
        ))}
        {error && (
          <p role="alert" className="text-sm text-red-800 sm:col-span-2">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button
            type="submit"
            name="operation"
            value="save"
            className="min-h-11 rounded-lg bg-[#087e68] px-4 font-semibold text-white"
          >
            ذخیره نشانی
          </button>
          {entry && !entry.isDefault && (
            <button
              type="submit"
              name="operation"
              value="default"
              formNoValidate
              className="min-h-11 px-3 font-semibold text-[#087e68]"
            >
              انتخاب به عنوان نشانی پیش‌فرض
            </button>
          )}
          {entry && (
            <button
              type="submit"
              name="operation"
              value="delete"
              formNoValidate
              className="min-h-11 px-3 font-semibold text-red-800"
            >
              حذف نشانی
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
