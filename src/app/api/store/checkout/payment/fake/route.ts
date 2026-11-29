import type { NextRequest } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { getDemoPaymentDependencies } from "@/lib/infrastructure/payment/demoPaymentDependencies";
import { guestFakePaymentHandler } from "@/lib/presentation/http/payment/guestFakePayment";

export function POST(request: NextRequest) {
  const dependencies = getDemoPaymentDependencies();
  if (!dependencies)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  return guestFakePaymentHandler(
    request,
    true,
    dependencies,
    readCustomerSession,
  );
}
