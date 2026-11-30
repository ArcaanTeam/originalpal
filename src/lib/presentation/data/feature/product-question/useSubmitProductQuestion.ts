import { useMutation } from "@tanstack/react-query";

export default function useSubmitProductQuestion(productId: string) {
  return useMutation({
    mutationFn: async (body: string) => {
      const response = await fetch("/api/store/product-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, body }),
      });
      if (!response.ok) throw new Error("Could not submit product question");
    },
  });
}
