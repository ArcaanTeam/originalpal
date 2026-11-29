import { useMutation } from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export default function useReviewDecision(id: string, refresh: () => void) {
  return useMutation({
    mutationFn: (decision: "approved" | "rejected") =>
      requestJson("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      }),
    onSuccess: refresh,
  });
}
