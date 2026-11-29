import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid, unauthorized } from "@/lib/application/errors";
import type { ReturnRequestInput } from "@/lib/application/usecase/returns/requestReturn";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { writeError } from "@/lib/presentation/http/errors";

const body = z.object({
  orderId: z.uuid(),
  variantId: z.uuid(),
  quantity: z.number().int().positive(),
  reason: z.string().max(120),
  description: z.string().max(3000),
});
const headers = { "Cache-Control": "private, no-store" };

export async function requestReturnHandler(
  request: NextRequest,
  deps: {
    readCustomer(token: string): Promise<{ id: string } | null>;
    place(input: ReturnRequestInput): Promise<string>;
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
    ) {
      throw invalid("return_invalid", "expected a same-site JSON request");
    }
    const token = parseCustomerSessionToken(
      request.cookies.get(customerSessionCookie)?.value,
    );
    const customer = token ? await deps.readCustomer(token) : null;
    if (!customer)
      throw unauthorized(
        "customer sign-in required",
        "customer_sign_in_required",
      );

    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid("return_invalid", "invalid return request");
    const id = await deps.place({ ...parsed.data, customerId: customer.id });
    return Response.json({ id, status: "requested" }, { status: 201, headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
