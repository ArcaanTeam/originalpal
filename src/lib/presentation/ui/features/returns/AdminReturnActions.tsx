"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import type { StaffReturnAction } from "@/lib/domain/order/returns";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export default function AdminReturnActions({
  id,
  actions,
}: {
  id: string;
  actions: readonly StaffReturnAction[];
}) {
  const router = useRouter();
  const labels = getDictionary().returns;
  const mutation = useMutation({
    mutationFn: (status: StaffReturnAction) =>
      requestJson<void>(
        `/api/admin/returns/${encodeURIComponent(id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
        { toastOnError: false },
      ),
    onSuccess: () => router.refresh(),
  });
  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.map((status) => (
        <Button
          key={status}
          type="button"
          variant={status === "rejected" ? "outline" : "default"}
          disabled={mutation.isPending || mutation.isSuccess}
          onClick={() => {
            if (
              status !== "refund_to_wallet" ||
              window.confirm(labels.confirmWalletRefund)
            ) {
              mutation.mutate(status);
            }
          }}
        >
          {labels.staffAction[status]}
        </Button>
      ))}
      {mutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          {labels.staffError}
        </p>
      )}
    </div>
  );
}
