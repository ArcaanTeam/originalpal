import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid, unauthorized } from "@/lib/application/errors";
import type { ProductQuestionSubmission } from "@/lib/application/port/product-question";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { writeError } from "@/lib/presentation/http/errors";

const payload = z.object({ productId: z.uuid(), body: z.string().max(1000) });
const headers = { "Cache-Control": "private, no-store" };

export async function submitProductQuestionHandler(
  request: NextRequest,
  deps: {
    readSession(token: string): Promise<{ id: string } | null>;
    submit(question: ProductQuestionSubmission): Promise<void>;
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
      throw invalid(
        "product_question_invalid",
        "expected a same-site JSON request",
      );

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
    if (!parsed.success)
      throw invalid("product_question_invalid", "invalid product question");

    await deps.submit({ ...parsed.data, customerId: customer.id });
    return Response.json({ status: "pending" }, { status: 201, headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
