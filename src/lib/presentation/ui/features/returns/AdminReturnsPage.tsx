import { z } from "zod";
import {
  STAFF_RETURN_STATUSES,
  type StaffReturnAction,
  staffReturnPreviousStatus,
} from "@/lib/domain/order/returns";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { listStaffReturns } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import AdminReturnActions from "./AdminReturnActions";
import AdminReturnsUI from "./AdminReturnsUI";

const pageSize = 25;
const number = new Intl.NumberFormat("fa-IR");

export default async function AdminReturnsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/returns");
  const query = await searchParams;
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(50_000)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const items = await listStaffReturns((page - 1) * pageSize, pageSize + 1);
  const labels = getDictionary();
  return (
    <AdminReturnsUI
      items={items.slice(0, pageSize).map((item) => {
        const actions: StaffReturnAction[] = STAFF_RETURN_STATUSES.filter(
          (status) => staffReturnPreviousStatus[status] === item.status,
        );
        if (item.status === "received") actions.push("refund_to_wallet");
        return {
          id: item.id,
          orderId: item.orderId,
          orderNumber: number.format(item.orderNumber),
          productName: item.productName,
          quantity: number.format(item.quantity),
          reason: item.reason,
          description: item.description,
          status: labels.returns.status[item.status],
          walletRefund:
            item.walletRefundToman === null
              ? undefined
              : `${number.format(BigInt(item.walletRefundToman))} ${labels.store.toman}`,
          date: faDateTimeFormatter.format(item.createdAt),
          actions: actions.length ? (
            <AdminReturnActions
              key={item.status}
              id={item.id}
              actions={actions}
            />
          ) : null,
        };
      })}
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < 50_000 && items.length > pageSize
          ? `?page=${page + 1}`
          : undefined
      }
      translations={{ ...labels.returns, order: labels.orders.order }}
    />
  );
}
