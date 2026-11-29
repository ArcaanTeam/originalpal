import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import {
  notFound,
  unauthorized,
  validationError,
} from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { FulfillmentChange } from "@/lib/application/usecase/order/advanceFulfillment";
import { Permission } from "@/lib/domain/auth/permission";
import { writeError } from "@/lib/presentation/http/errors";

const fields = z.discriminatedUnion("status", [
  z.object({ status: z.literal("processing") }),
  z.object({
    status: z.literal("shipped"),
    carrier: z.string().trim().min(1).max(100),
    trackingCode: z.string().trim().min(1).max(100),
  }),
  z.object({ status: z.literal("delivered") }),
]);

export async function handleFulfillment(
  request: Request,
  session: VerifiedAccessToken | null,
  id: string,
  advance: (change: FulfillmentChange) => Promise<void>,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (!z.uuid().safeParse(id).success)
      throw notFound("order_not_found", "order not found");
    const parsed = fields.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw validationError(
        "invalid fulfillment data",
        parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          code: issue.code,
          message: issue.message,
        })),
      );
    await advance({ ...parsed.data, orderId: id, actorId: session.sub });
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return writeError(error);
  }
}
