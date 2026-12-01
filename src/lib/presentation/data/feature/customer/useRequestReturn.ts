import { useMutation } from "@tanstack/react-query";

type RequestInput = {
  orderId: string;
  variantId: string;
  quantity: number;
  reason: string;
  description: string;
};

export default function useRequestReturn(onSuccess: () => void) {
  return useMutation({
    mutationFn: async (input: RequestInput) => {
      const response = await fetch("/api/store/customer/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          error?.reason === "return_window_closed" ? "window_closed" : "failed",
        );
      }
    },
    onSuccess,
  });
}
