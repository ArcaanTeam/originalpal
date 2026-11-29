import type { NextRequest } from "next/server";
import { getZarinpalSandboxDependencies } from "@/lib/infrastructure/payment/zarinpalSandboxDependencies";
import { returnFromZarinpal } from "@/lib/presentation/http/payment/zarinpalCheckout";

export function GET(request: NextRequest) {
  const dependencies = getZarinpalSandboxDependencies();
  if (!dependencies)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  return returnFromZarinpal(request, dependencies);
}
