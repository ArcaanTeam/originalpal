import { z } from "zod";
import { ticketPriorities, ticketStatuses } from "@/lib/domain/support/ticket";

const fields = z.object({
  id: z.uuid(),
  status: z.enum(ticketStatuses),
  priority: z.enum(ticketPriorities),
  reply: z.string().trim().max(3000),
});

export function parseStaffTicketForm(form: FormData) {
  const parsed = fields.safeParse({
    id: form.get("id"),
    status: form.get("status"),
    priority: form.get("priority"),
    reply: form.get("reply"),
  });
  return parsed.success
    ? { ...parsed.data, assignSelf: form.get("assignSelf") === "on" }
    : null;
}
