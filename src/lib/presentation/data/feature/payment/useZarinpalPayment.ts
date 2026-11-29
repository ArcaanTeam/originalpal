import { z } from "zod";
import { useMutation } from "@tanstack/react-query";

const startResponse = z.object({
  redirectUrl: z
    .string()
    .regex(
      /^https:\/\/sandbox\.zarinpal\.com\/pg\/StartPay\/S[A-Za-z0-9]{35}$/,
    ),
});

export interface UseZarinpalPaymentReturn {
  pay(): void;
  pending: boolean;
  failed: boolean;
}

export default function useZarinpalPayment(
  orderId: string,
  navigate: (url: string) => void,
): UseZarinpalPaymentReturn {
  const { mutate, isPending, isError, isSuccess } = useMutation({
    mutationFn: async () => {
      const response = await fetch(
        "/api/store/checkout/payment/zarinpal/start",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        },
      );
      if (!response.ok) throw new Error("ZarinPal payment start failed");
      return startResponse.parse(await response.json()).redirectUrl;
    },
    onSuccess: (url) => navigate(url),
  });
  return { pay: mutate, pending: isPending || isSuccess, failed: isError };
}
