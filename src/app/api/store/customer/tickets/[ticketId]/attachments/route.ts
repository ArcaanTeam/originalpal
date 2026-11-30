import type { NextRequest } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { addTicketAttachment } from "@/lib/infrastructure/persistence/support/ticketAttachments";
import { uploadTicketAttachment } from "@/lib/presentation/http/support/ticketAttachmentHandler";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> },
) {
  const { ticketId } = await params;
  return uploadTicketAttachment(request, ticketId, {
    readCustomer: readCustomerSession,
    save: addTicketAttachment,
  });
}
