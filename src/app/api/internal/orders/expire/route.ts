import { sweepExpiredOrders } from "@/lib/infrastructure/container";
import { getServerEnv } from "@/lib/infrastructure/env";
import { handleOrderExpiry } from "@/lib/presentation/http/order/expiryJob";

export async function POST(request: Request) {
  return handleOrderExpiry(
    request,
    getServerEnv().ORDER_EXPIRY_TOKEN,
    sweepExpiredOrders,
  );
}
