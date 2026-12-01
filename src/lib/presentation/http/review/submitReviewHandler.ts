import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid, unauthorized } from "@/lib/application/errors";
import type { ReviewSubmission } from "@/lib/application/usecase/review/submitReview";
import { reviewNoteMaxLength } from "@/lib/domain/review/reviewNote";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { writeError } from "@/lib/presentation/http/errors";

const payload = z.object({
  productId: z.uuid(),
  rating: z.number(),
  title: z.string().max(160),
  body: z.string().max(3000),
  pros: z.string().max(reviewNoteMaxLength).optional(),
  cons: z.string().max(reviewNoteMaxLength).optional(),
  showName: z.boolean().optional(),
});
const headers = { "Cache-Control": "private, no-store" };

export async function submitReviewHandler(
  request: NextRequest,
  deps: {
    readSession(
      token: string,
    ): Promise<{ id: string; displayName?: string | null } | null>;
    submit(review: ReviewSubmission): Promise<void>;
  },
) {
  try {
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json"
    )
      throw invalid("review_invalid", "expected a same-site JSON request");

    const token = parseCustomerSessionToken(
      request.cookies.get(customerSessionCookie)?.value,
    );
    const customer = token && (await deps.readSession(token));
    if (!customer)
      throw unauthorized(
        "customer sign-in required",
        "customer_sign_in_required",
      );

    const parsed = payload.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw invalid("review_invalid", "invalid review");

    const { showName, ...feedback } = parsed.data;
    const author = showName ? customer.displayName?.trim() : undefined;
    await deps.submit({
      ...feedback,
      customerId: customer.id,
      ...(author && { author }),
    });
    return Response.json({ status: "pending" }, { status: 201, headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
