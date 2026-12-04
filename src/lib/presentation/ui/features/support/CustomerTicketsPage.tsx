import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import {
  listCustomerOrders,
  readCustomerTicketMessages,
  readCustomerTickets,
} from "@/lib/infrastructure/container";
import { listTicketAttachments } from "@/lib/infrastructure/persistence/support/ticketAttachments";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import EvidenceUploadForm from "@/lib/presentation/ui/components/ui/EvidenceUploadForm";
import CustomerTicketForm, { type SubmitTicket } from "./CustomerTicketForm";
import CustomerTicketReplyForm from "./CustomerTicketReplyForm";
import CustomerTicketsUI from "./CustomerTicketsUI";

const size = DEFAULT_PAGE_SIZE;
const maxPage = 50_000;
const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerTicketsPage({
  searchParams,
  submit,
  reply,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
  submit: SubmitTicket;
  reply: SubmitTicket;
}) {
  await connection();
  const customer = await customerFromCookies();
  if (!customer) redirect(customerSignInHref("/store/account/messages"));
  const query = await searchParams;
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(maxPage)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const [tickets, orders] = await Promise.all([
    readCustomerTickets(customer.id, (page - 1) * size, size + 1),
    listCustomerOrders(customer.id, undefined, undefined, 25),
  ]);
  const visible = tickets.slice(0, size);
  const ids = visible.map(({ id }) => id);
  const [messageRows, attachmentRows] = await Promise.all([
    readCustomerTicketMessages(customer.id, ids),
    listTicketAttachments(customer.id, ids),
  ]);
  const messages = Map.groupBy(messageRows, (message) => message.ticketId);
  const attachments = Map.groupBy(
    attachmentRows,
    (attachment) => attachment.ticketId,
  );
  const labels = getDictionary();
  const orderLabel = (value: number) =>
    `${labels.orders.order} ${number.format(value)}`;

  return (
    <CustomerTicketsUI
      tickets={visible.map((ticket) => ({
        id: ticket.id,
        reply:
          ticket.status !== "closed" ? (
            <CustomerTicketReplyForm
              ticketId={ticket.id}
              send={reply}
              translations={labels.support}
            />
          ) : undefined,
        attachments: (attachments.get(ticket.id) ?? []).map(
          ({ id }, index) => ({
            href: `/api/store/customer/tickets/${ticket.id}/attachments/${id}`,
            label: labels.support.attachment + " " + number.format(index + 1),
          }),
        ),
        upload:
          ticket.status !== "closed" &&
          (attachments.get(ticket.id)?.length ?? 0) < 5 ? (
            <EvidenceUploadForm
              endpoint={`/api/store/customer/tickets/${ticket.id}/attachments`}
              accept="image/jpeg,image/png,image/webp"
              labels={labels.support}
            />
          ) : undefined,
        subject: ticket.subject,
        status: labels.support.status[ticket.status],
        date: faDateTimeFormatter.format(ticket.createdAt),
        order:
          ticket.orderId && ticket.orderNumber !== null
            ? {
                href: `/store/orders/${ticket.orderId}`,
                label: orderLabel(ticket.orderNumber),
              }
            : undefined,
        messages: (messages.get(ticket.id) ?? []).map((message) => ({
          id: message.id,
          sender: labels.support[message.sender],
          date: faDateTimeFormatter.format(message.createdAt),
          body: message.body,
        })),
      }))}
      form={
        <CustomerTicketForm
          orders={orders.map((order) => ({
            id: order.id,
            label: orderLabel(order.number),
          }))}
          submit={submit}
          translations={labels.support}
        />
      }
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < maxPage && tickets.length > size
          ? `?page=${page + 1}`
          : undefined
      }
      translations={{ ...labels.support, account: labels.customer.account }}
    />
  );
}
