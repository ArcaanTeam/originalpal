import { getServerEnv } from "@/lib/infrastructure/env";
import { getReceiptDeliveryWorker } from "@/lib/infrastructure/notification/receiptDelivery";
import { handleOrderExpiry } from "@/lib/presentation/http/order/expiryJob";

export function POST(request: Request) {
  const worker = getReceiptDeliveryWorker();
  if (!worker)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return handleOrderExpiry(request, getServerEnv().ORDER_EXPIRY_TOKEN, worker);
}
