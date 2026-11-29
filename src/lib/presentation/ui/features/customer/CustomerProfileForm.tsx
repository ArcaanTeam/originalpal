"use client";

import { useActionState } from "react";

export default function CustomerProfileForm({
  name,
  change,
}: {
  name: string;
  change(
    previous: { error?: string; saved?: boolean },
    form: FormData,
  ): Promise<{ error?: string; saved?: boolean }>;
}) {
  const [state, action, pending] = useActionState(change, {});
  return (
    <form action={action} className="space-y-4">
      <label className="grid gap-2 text-sm">
        نام و نام خانوادگی
        <input
          name="displayName"
          defaultValue={name}
          maxLength={120}
          autoComplete="name"
          className="min-h-11 rounded-lg border px-3"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-red-800">
          {state.error}
        </p>
      )}
      {state.saved && <p role="status">تغییرات ذخیره شد.</p>}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
      >
        ذخیره تغییرات
      </button>
    </form>
  );
}
