import { moderateReviewUseCase } from "@/lib/application/usecase/review/moderateReview";
import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readPendingReviewPage } from "@/lib/infrastructure/persistence/review/reviewModeration";
import { updateReviewDecision } from "@/lib/infrastructure/persistence/review/reviewModeration";
import { adminCollectionHandler } from "@/lib/presentation/http/adminCollection";
import { pendingReviewCollectionRules } from "@/lib/presentation/http/panelCollectionRules";
import { handleReviewModeration } from "@/lib/presentation/http/review/reviewModeration";

const moderate = moderateReviewUseCase(updateReviewDecision);

export async function POST(request: Request) {
  return handleReviewModeration(
    request,
    await getSessionFromRequest(request),
    moderate,
  );
}

export async function GET(request: Request) {
  return adminCollectionHandler(request, await getSessionFromRequest(request), {
    permission: Permission.ProductsManage,
    rules: pendingReviewCollectionRules,
    read: readPendingReviewPage,
  });
}
