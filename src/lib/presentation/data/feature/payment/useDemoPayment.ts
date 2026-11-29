import { useRef } from "react";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";

const endpoint = "/api/store/checkout/payment/fake";

async function post(
  command:
    | { action: "start"; orderId: string }
    | { action: "confirm"; authority: string },
) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  if (!response.ok) throw new Error("Demo payment request failed");
  return response.json() as Promise<unknown>;
}

export interface UseDemoPaymentReturn {
  pay(): void;
  pending: boolean;
  failed: boolean;
  paid: boolean;
}

export default function useDemoPayment(
  orderId: string,
  onPaid: () => void,
): UseDemoPaymentReturn {
  const authority = useRef<string | null>(null);
  const { mutate, isPending, isError, isSuccess } = useMutation({
    mutationFn: async () => {
      if (!authority.current) {
        const started = await post({ action: "start", orderId });
        authority.current = z
          .object({ authority: z.uuidv4() })
          .parse(started).authority;
      }
      const result = await post({
        action: "confirm",
        authority: authority.current,
      });
      const { outcome } = z
        .object({ outcome: z.string().nullable() })
        .parse(result);
      if (outcome === null) authority.current = null;
      if (outcome !== "applied")
        throw new Error("Demo payment was not applied");
    },
    onSuccess: onPaid,
  });
  return { pay: mutate, pending: isPending, failed: isError, paid: isSuccess };
}
