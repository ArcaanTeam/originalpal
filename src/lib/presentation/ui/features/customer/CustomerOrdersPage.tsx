import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import { ORDER_STATUSES } from "@/lib/domain/order/order";
import { listCustomerOrders } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import {
  customerOrdersHref,
  parseCustomerOrderFilters,
  type CustomerOrderSearch,
} from "@/lib/presentation/http/order/customerOrderFilters";
import { checkoutHref } from "@/lib/presentation/http/payment/checkoutDestination";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import CustomerOrdersUI from "./CustomerOrdersUI";

const labels = getDictionary();
const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<CustomerOrderSearch>;
}) {
  await connection();
  const [jar, query] = await Promise.all([cookies(), searchParams]);
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  if (!customer) redirect(customerSignInHref("/store/account/orders"));

  const { before, status } = parseCustomerOrderFilters(query);
  const rows = await listCustomerOrders(customer.id, before, status);
  const orders = rows.slice(0, DEFAULT_PAGE_SIZE);
  const next = rows.length > orders.length ? orders.at(-1)?.number : undefined;
  const now = new Date();
  return (
    <CustomerOrdersUI
      orders={orders.map((order) => ({
        id: order.id,
        href:
          order.status === "pending_payment" && order.reservationExpiresAt > now
            ? checkoutHref(order.id, "payment")
            : `/store/orders/${order.id}`,
        label: `${labels.orders.order} ${number.format(order.number)}`,
        status: labels.orders.status[order.status],
        date: faDateTimeFormatter.format(order.createdAt),
        total: `${number.format(BigInt(order.payableToman))} ${labels.store.toman}`,
      }))}
      status={status}
      statuses={ORDER_STATUSES.map((value) => ({
        value,
        label: labels.orders.status[value],
      }))}
      next={
        next !== undefined
          ? customerOrdersHref({ status, before: next })
          : undefined
      }
      translations={{
        title: labels.orders.customerTitle,
        account: labels.customer.account,
        empty: status
          ? labels.orders.emptyFiltered
          : labels.orders.customerEmpty,
        filter: labels.orders.filterStatus,
        all: labels.orders.allStatuses,
        apply: labels.store.applyFilters,
        next: labels.orders.next,
      }}
    />
  );
}
