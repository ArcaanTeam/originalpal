import { useMutation } from "@tanstack/react-query";

export default function useSubmitReview(productId: string) {
  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch("/api/store/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: Number(data.get("rating")),
          title: data.get("title"),
          body: data.get("body"),
          pros: data.get("pros") ?? undefined,
          cons: data.get("cons") ?? undefined,
          showName: data.has("showName"),
        }),
      });
      if (!response.ok)
        throw new Error(response.status === 409 ? "duplicate" : "failed");
    },
  });
}
