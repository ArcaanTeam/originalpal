"use client";

import { useRouter } from "next/navigation";
import useReviewDecision from "@/lib/presentation/data/feature/review/useReviewDecision";
import ReviewDecisionUI from "./ReviewDecisionUI";

export default function ReviewDecision({ id }: { id: string }) {
  const router = useRouter();
  const decision = useReviewDecision(id, () => router.refresh());
  return (
    <ReviewDecisionUI
      disabled={decision.isPending || decision.isSuccess}
      failed={decision.isError}
      onApprove={() => decision.mutate("approved")}
      onReject={() => decision.mutate("rejected")}
    />
  );
}
