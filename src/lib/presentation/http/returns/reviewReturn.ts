import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { invalid, notFound, unauthorized } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import { Permission } from "@/lib/domain/auth/permission";
import {
  STAFF_RETURN_STATUSES,
  type StaffReturnAction,
} from "@/lib/domain/order/returns";
import { writeError } from "@/lib/presentation/http/errors";

const body = z
  .object({ status: z.enum([...STAFF_RETURN_STATUSES, "refund_to_wallet"]) })
  .strict();

export async function reviewReturnHandler(
  request: Request,
  session: VerifiedAccessToken | null,
  id: string,
  change: (
    id: string,
    status: StaffReturnAction,
    actorId: string,
  ) => Promise<void>,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (!z.uuid().safeParse(id).success)
      throw notFound("return_not_found", "return request not found");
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
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid("return_invalid", "invalid return status");
    await change(id, parsed.data.status, session.sub);
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
}
