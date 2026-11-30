import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import {
  findAdminTicket,
  listAdminTicketMessages,
} from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import AdminTicketDetailUI from "./AdminTicketDetailUI";
import AdminTicketForm, { type SaveStaffTicket } from "./AdminTicketForm";
import { adminTicketView } from "./adminTicketView";

const number = new Intl.NumberFormat("fa-IR");

export default async function AdminTicketDetailPage({
  params,
  save,
}: {
  params: Promise<{ id: string }>;
  save: SaveStaffTicket;
}) {
  await connection();
  assertPageRouteAccess(
    await getSessionFromCookies(),
    "/admin/support/tickets",
  );
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const ticket = await findAdminTicket(id);
  if (!ticket) notFound();
  const thread = await listAdminTicketMessages(id);
  const labels = getDictionary();

  return (
    <AdminTicketDetailUI
      ticket={adminTicketView(ticket, labels.support)}
      order={
        ticket.orderId && ticket.orderNumber !== null
          ? {
              href: `/admin/orders/${ticket.orderId}`,
              label: `${labels.orders.order} ${number.format(ticket.orderNumber)}`,
            }
          : undefined
      }
      thread={thread.map((message) => ({
        id: message.id,
        sender:
          message.sender === "customer"
            ? labels.support.customerLabel
            : labels.support.staff,
        date: faDateTimeFormatter.format(message.createdAt),
        body: message.body,
      }))}
      form={
        <AdminTicketForm
          key={`${ticket.status}:${ticket.priority}`}
          id={id}
          status={ticket.status}
          priority={ticket.priority}
          save={save}
          translations={labels.support}
        />
      }
      translations={labels.support}
    />
  );
}
