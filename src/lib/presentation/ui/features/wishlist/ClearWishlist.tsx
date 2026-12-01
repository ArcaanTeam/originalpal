"use client";

import { useActionState } from "react";
import { clearWishlist } from "./changeWishlist";

export default function ClearWishlist() {
  const [state, action, pending] = useActionState(clearWishlist, {});
  return (
    <details className="max-w-sm rounded-xl border border-[#eeece7] bg-white px-3">
      <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-red-800">
        حذف همه
      </summary>
      <form action={action} className="space-y-3 pb-3">
        <p className="text-sm">همهٔ محصولات از علاقه‌مندی‌ها حذف شوند؟</p>
        <input type="hidden" name="confirmed" value="yes" />
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-lg bg-red-800 px-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          تأیید حذف همه
        </button>
        {state.error && (
          <p role="alert" className="text-sm text-red-800">
            {state.error}
          </p>
        )}
      </form>
    </details>
  );
}
