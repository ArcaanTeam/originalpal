import { notFound } from "next/navigation";
import { z } from "zod";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import type { AdminOrderRow } from "@/lib/application/port/order";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import {
  readAdminOrder,
  readStaffOrderPage,
} from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import {
  panelCollectionQuery,
  type CollectionPageParams,
} from "@/lib/presentation/http/panelCollectionQueries";
import { staffOrderCollectionRules } from "@/lib/presentation/http/panelCollectionRules";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import AdminFulfillmentForm from "./AdminFulfillmentForm";
import AdminOrderUI from "./AdminOrderUI";
import AdminOrdersUI from "./AdminOrdersUI";

const dictionary = getDictionary();
const labels = dictionary.orders;
const numbers = new Intl.NumberFormat("fa-IR");
const money = (value: string | number) =>
  `${numbers.format(BigInt(value))} ${dictionary.store.toman}`;
const view = (row: AdminOrderRow) => ({
  href: `/admin/orders/${row.id}`,
  number: numbers.format(row.number),
  status: labels.status[row.status],
  statusKey: row.status,
  total: money(row.payableToman),
  date: faDateTimeFormatter.format(row.createdAt),
  expiry:
    row.status === "pending_payment"
      ? faDateTimeFormatter.format(row.reservationExpiresAt)
      : null,
});

export async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/orders");
  const params = await searchParams;
  const { before } = params;
  const cursor = z.coerce
    .number()
    .int()
    .min(1)
    .max(2147483647)
    .safeParse(typeof before === "string" ? before : undefined).data;
  const query = panelCollectionQuery(params, staffOrderCollectionRules);
  const result = await readStaffOrderPage(query, cursor);
  return (
    <AdminOrdersUI
      returnsLabel={dictionary.returns.staffTitle}
      translations={labels}
      orders={result.rows.map(view)}
      statuses={labels.status}
      collection={{
        query: { ...query, page: result.pagination.page },
        pagination: result.pagination,
      }}
    />
  );
}

export async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/orders");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const order = await readAdminOrder(id).catch((error: unknown) => {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    )
      notFound();
    throw error;
  });
  const address = order.address;
  const next =
    order.status === "paid"
      ? "processing"
      : order.status === "processing"
        ? "shipped"
        : order.status === "shipped"
          ? "delivered"
          : undefined;
  const receipt = order.receiptDelivery;
  return (
    <AdminOrderUI
      receiptDelivery={
        receipt
          ? {
              status: receipt.deliveredAt
                ? labels.receiptAccepted
                : receipt.attempts > 0
                  ? labels.receiptAwaiting
                  : labels.receiptQueued,
              attempts: numbers.format(receipt.attempts),
              date: receipt.deliveredAt
                ? faDateTimeFormatter.format(receipt.deliveredAt)
                : null,
            }
          : null
      }
      translations={labels}
      order={view(order)}
      shipping={`${order.shipping.label} · ${money(order.shipping.priceToman)}`}
      address={[address.province, address.city, address.addressLine].join("، ")}
      contact={[address.recipient, address.mobile, address.postalCode].join(
        " · ",
      )}
      itemsSubtotal={money(order.itemsTotalToman)}
      fulfillmentForm={
        next ? (
          <AdminFulfillmentForm key={next} id={id} next={next} />
        ) : undefined
      }
      fulfillment={order.fulfillment.map((event) => ({
        status: labels.status[event.status],
        carrier: event.carrier,
        trackingCode: event.trackingCode,
        date: faDateTimeFormatter.format(event.createdAt),
      }))}
      payments={order.payments.map((receipt) => ({
        provider: receipt.provider,
        reference: receipt.reference,
        outcome: labels.paymentOutcome[receipt.outcome],
        amount: money(receipt.amountToman),
        date: faDateTimeFormatter.format(receipt.recordedAt),
      }))}
      lines={order.lines.map((line) => ({
        id: line.variantId,
        name: line.name,
        amount: `${numbers.format(line.quantity)} × ${money(line.priceToman)}`,
      }))}
    />
  );
}
