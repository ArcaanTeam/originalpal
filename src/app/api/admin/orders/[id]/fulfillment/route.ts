import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { advanceFulfillment } from "@/lib/infrastructure/container";
import { handleFulfillment } from "@/lib/presentation/http/order/fulfillment";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return handleFulfillment(request, session, id, advanceFulfillment);
}
