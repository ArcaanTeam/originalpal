import type { NextRequest } from "next/server";
import { sessionHasAnyPermission } from "@/lib/application/auth/authorization";
import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readReturnEvidenceFile } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { downloadReturnEvidence } from "@/lib/presentation/http/returns/returnEvidenceHandler";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ returnId: string; id: string }> },
) {
  const { returnId, id } = await params;
  return downloadReturnEvidence(request, returnId, id, {
    readCustomer: readCustomerSession,
    isStaff: async (incoming) => {
      const session = await getSessionFromRequest(incoming);
      return (
        session !== null &&
        sessionHasAnyPermission(session, [Permission.ProductsManage])
      );
    },
    read: readReturnEvidenceFile,
  });
}
