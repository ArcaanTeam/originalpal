import type { NextRequest } from "next/server";
import { cancelPendingOrder } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { cancelPendingOrderHandler } from "@/lib/presentation/http/order/cancelPendingOrderHandler";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return cancelPendingOrderHandler(
    request,
    id,
    readCustomerSession,
    cancelPendingOrder,
  );
}
