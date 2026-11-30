import type { NextRequest } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { readTicketAttachment } from "@/lib/infrastructure/persistence/support/ticketAttachments";
import { downloadTicketAttachment } from "@/lib/presentation/http/support/ticketAttachmentHandler";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ticketId: string; id: string }> },
) {
  const { ticketId, id } = await params;
  return downloadTicketAttachment(request, ticketId, id, {
    readCustomer: readCustomerSession,
    read: readTicketAttachment,
  });
}
