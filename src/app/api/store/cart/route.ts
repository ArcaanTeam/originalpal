import type { NextRequest } from "next/server";
import { changeGuestCart, readGuestCart } from "@/lib/infrastructure/container";
import { guestCartHandler } from "@/lib/presentation/http/cart/controller";
import { resolveCartRequest } from "@/lib/presentation/http/cart/resolveCartRequest";

function handle(request: NextRequest) {
  return guestCartHandler(
    { read: readGuestCart, change: changeGuestCart },
    request,
    resolveCartRequest,
  );
}
export { handle as GET, handle as PUT };
