"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

export default function CancelPendingOrder({
  orderId,
  translations: t,
}: {
  orderId: string;
  translations: Record<
    "start" | "prompt" | "confirm" | "keep" | "error",
    string
  >;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const cancel = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/store/orders/${orderId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!response.ok) throw new Error("Cancellation failed");
    },
    onSuccess: () => router.refresh(),
  });

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-11 font-semibold text-red-800 hover:underline"
      >
        {t.start}
      </button>
    );
  }
  return (
    <div className="basis-full space-y-2 rounded-xl border border-red-100 bg-red-50 p-3">
      <p className="text-sm">{t.prompt}</p>
      {cancel.isError && (
        <p role="alert" className="text-sm text-red-800">
          {t.error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={cancel.isPending || cancel.isSuccess}
          onClick={() => cancel.mutate()}
          className="min-h-11 rounded-lg bg-red-800 px-3 text-sm font-bold text-white disabled:opacity-60"
        >
          {t.confirm}
        </button>
        <button
          type="button"
          disabled={cancel.isPending || cancel.isSuccess}
          onClick={() => setConfirming(false)}
          className="min-h-11 px-2 text-sm font-semibold"
        >
          {t.keep}
        </button>
      </div>
    </div>
  );
}
