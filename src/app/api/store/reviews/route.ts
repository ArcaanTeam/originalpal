import type { NextRequest } from "next/server";
import { submitReviewUseCase } from "@/lib/application/usecase/review/submitReview";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { saveReview } from "@/lib/infrastructure/persistence/review/saveReview";
import { submitReviewHandler } from "@/lib/presentation/http/review/submitReviewHandler";

const submit = submitReviewUseCase(saveReview);

export function POST(request: NextRequest) {
  return submitReviewHandler(request, {
    readSession: readCustomerSession,
    submit,
  });
}
