"use server";

import { revalidatePath } from "next/cache";
import {
  openCustomerTicket,
  saveCustomerTicketReply,
} from "@/lib/infrastructure/container";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import {
  parseTicketForm,
  parseTicketReply,
} from "@/lib/presentation/http/support/ticketForm";

export async function submitTicket(
  _previous: string,
  form: FormData,
): Promise<string> {
  const customer = await customerFromCookies();
  if (!customer) return "signIn";
  const input = parseTicketForm(form);
  if (!input) return "invalid";
  if (!(await openCustomerTicket(customer.id, input)))
    return "orderUnavailable";
  revalidatePath("/store/account/messages");
  return "saved";
}

export async function replyToTicket(
  _previous: string,
  form: FormData,
): Promise<string> {
  const customer = await customerFromCookies();
  if (!customer) return "signIn";
  const input = parseTicketReply(form);
  if (!input) return "invalid";
  const result = await saveCustomerTicketReply(
    customer.id,
    input.ticketId,
    input.message,
  );
  if (result !== "saved") return result;
  revalidatePath("/store/account/messages");
  revalidatePath(`/admin/support/tickets/${input.ticketId}`);
  return result;
}
