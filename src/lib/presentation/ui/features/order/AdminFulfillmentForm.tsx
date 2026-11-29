"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

const labels = getDictionary().orders;

export default function AdminFulfillmentForm({
  id,
  next,
}: {
  id: string;
  next: "processing" | "shipped" | "delivered";
}) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: (tracking: { carrier?: string; trackingCode?: string }) =>
      requestJson(`/api/admin/orders/${encodeURIComponent(id)}/fulfillment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next, ...tracking }),
      }),
    onSuccess: () => router.refresh(),
  });

  return (
    <form
      className="rounded-xl border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        mutation.mutate(
          next === "shipped"
            ? {
                carrier: String(form.get("carrier") ?? ""),
                trackingCode: String(form.get("trackingCode") ?? ""),
              }
            : {},
        );
      }}
    >
      <fieldset
        disabled={mutation.isPending || mutation.isSuccess}
        className="grid gap-3 sm:grid-cols-2"
      >
        <legend className="mb-3 font-semibold">{labels.fulfillment}</legend>
        {next === "shipped" && (
          <>
            <label className="grid gap-2 text-sm">
              {labels.carrier}
              <Input
                name="carrier"
                required
                maxLength={100}
                className="min-h-11"
              />
            </label>
            <label className="grid gap-2 text-sm">
              {labels.trackingCode}
              <Input
                name="trackingCode"
                dir="ltr"
                required
                maxLength={100}
                className="min-h-11"
              />
            </label>
          </>
        )}
        <Button type="submit" className="min-h-11 justify-self-start">
          {labels.fulfillmentAction[next]}
        </Button>
      </fieldset>
    </form>
  );
}
