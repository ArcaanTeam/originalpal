import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  adjustStock,
  listInventory,
  listStockAdjustments,
} from "@/lib/infrastructure/container";
import { adminInventoryHandler } from "@/lib/presentation/http/inventory/controller";

const deps = { adjustStock, listInventory, listStockAdjustments };
async function handle(request: Request) {
  return adminInventoryHandler(
    deps,
    await getSessionFromRequest(request),
    request,
  );
}

export { handle as GET, handle as POST };
