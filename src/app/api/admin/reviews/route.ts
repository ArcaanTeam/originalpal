import { moderateReviewUseCase } from "@/lib/application/usecase/review/moderateReview";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { updateReviewDecision } from "@/lib/infrastructure/persistence/review/reviewModeration";
import { handleReviewModeration } from "@/lib/presentation/http/review/reviewModeration";

const moderate = moderateReviewUseCase(updateReviewDecision);

export async function POST(request: Request) {
  return handleReviewModeration(
    request,
    await getSessionFromRequest(request),
    moderate,
  );
}
