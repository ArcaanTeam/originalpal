import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  listDeliveryRates,
  saveDeliveryRate,
} from "@/lib/infrastructure/container";
import { adminShippingHandler } from "@/lib/presentation/http/shipping/adminShipping";

async function handle(request: Request) {
  return adminShippingHandler(request, await getSessionFromRequest(request), {
    list: listDeliveryRates,
    save: saveDeliveryRate,
  });
}
export { handle as GET, handle as PUT };
