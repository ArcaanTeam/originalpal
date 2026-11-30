import type { NextRequest } from "next/server";
import { saveReturnEvidence } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { uploadReturnEvidence } from "@/lib/presentation/http/returns/returnEvidenceHandler";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ returnId: string }> },
) {
  const { returnId } = await params;
  return uploadReturnEvidence(request, returnId, {
    readCustomer: readCustomerSession,
    save: saveReturnEvidence,
  });
}
