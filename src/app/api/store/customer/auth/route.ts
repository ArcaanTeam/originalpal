import type { NextRequest } from "next/server";
import { getCustomerAuthDependencies } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { customerAuthHandler } from "@/lib/presentation/http/customer/customerAuth";

export function POST(request: NextRequest) {
  const dependencies = getCustomerAuthDependencies();
  if (!dependencies)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  return customerAuthHandler(
    request,
    dependencies,
    process.env.NODE_ENV === "production" ||
      request.nextUrl.protocol === "https:",
  );
}
