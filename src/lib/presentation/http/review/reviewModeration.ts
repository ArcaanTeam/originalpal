import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { invalid, unauthorized } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { ReviewDecision } from "@/lib/application/usecase/review/moderateReview";
import { Permission } from "@/lib/domain/auth/permission";
import { writeError } from "@/lib/presentation/http/errors";

const payload = z.object({
  id: z.uuid(),
  decision: z.enum(["approved", "rejected"]),
});

export async function handleReviewModeration(
  request: Request,
  session: VerifiedAccessToken | null,
  moderate: (id: string, decision: ReviewDecision) => Promise<void>,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json"
    )
      throw invalid("review_invalid", "expected a same-site JSON request");
    const parsed = payload.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid("review_invalid", "invalid review decision");
    await moderate(parsed.data.id, parsed.data.decision);
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return writeError(error);
  }
}
