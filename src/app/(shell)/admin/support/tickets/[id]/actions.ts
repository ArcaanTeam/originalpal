"use server";

import { revalidatePath } from "next/cache";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { saveStaffTicket } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { parseStaffTicketForm } from "@/lib/presentation/http/support/staffTicketForm";

export async function changeStaffTicket(
  _previous: string,
  form: FormData,
): Promise<string> {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/support/tickets");
  if (!session) return "invalid";
  const input = parseStaffTicketForm(form);
  if (!input) return "invalid";
  if (!(await saveStaffTicket({ ...input, actorId: session.sub })))
    return "missing";
  revalidatePath("/admin/support/tickets");
  revalidatePath(`/admin/support/tickets/${input.id}`);
  revalidatePath("/store/account/messages");
  return "saved";
}
