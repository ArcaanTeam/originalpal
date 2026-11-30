import { z } from "zod";
import type { NewSupportTicket } from "@/lib/application/port/support";

const fields = z.object({
  subject: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(3000),
  orderId: z.union([z.uuid(), z.literal("")]).transform((id) => id || null),
});

export function parseTicketForm(form: FormData): NewSupportTicket | null {
  return (
    fields.safeParse({
      subject: form.get("subject"),
      message: form.get("message"),
      orderId: form.get("orderId"),
    }).data ?? null
  );
}

const replyFields = z.object({
  ticketId: z.uuid(),
  message: fields.shape.message,
});

export function parseTicketReply(form: FormData) {
  return (
    replyFields.safeParse({
      ticketId: form.get("ticketId"),
      message: form.get("message"),
    }).data ?? null
  );
}
