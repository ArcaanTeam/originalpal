import type { NextRequest } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { getZarinpalSandboxDependencies } from "@/lib/infrastructure/payment/zarinpalSandboxDependencies";
import { startZarinpalCheckout } from "@/lib/presentation/http/payment/zarinpalCheckout";

export function POST(request: NextRequest) {
  const dependencies = getZarinpalSandboxDependencies();
  if (!dependencies)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  return startZarinpalCheckout(request, dependencies, readCustomerSession);
}
