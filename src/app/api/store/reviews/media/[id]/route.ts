import type { NextRequest } from "next/server";
import { sessionHasAnyPermission } from "@/lib/application/auth/authorization";
import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { readReviewMedia } from "@/lib/infrastructure/persistence/review/readReviewMedia";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { getReviewMedia } from "@/lib/presentation/http/review/reviewMediaHandler";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return getReviewMedia(request, id, {
    read: readReviewMedia,
    authorize: async (incoming) => {
      const session = await getSessionFromRequest(incoming);
      if (
        session &&
        sessionHasAnyPermission(session, [Permission.ProductsManage])
      )
        return { staff: true };
      const token = parseCustomerSessionToken(
        incoming.cookies.get(customerSessionCookie)?.value,
      );
      const customer = token && (await readCustomerSession(token));
      return customer ? { customerId: customer.id } : null;
    },
  });
}
