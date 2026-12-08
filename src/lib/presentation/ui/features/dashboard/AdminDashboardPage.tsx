import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readAdminDashboard } from "@/lib/infrastructure/persistence/dashboard/readAdminDashboard";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import AdminDashboardUI from "./AdminDashboardUI";

const number = new Intl.NumberFormat("fa-IR");

export default async function AdminDashboardPage() {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/dashboard");
  const snapshot = await readAdminDashboard();
  const labels = getDictionary();
  const money = (toman: string) =>
    `${number.format(BigInt(toman))} ${labels.store.toman}`;

  return (
    <AdminDashboardUI
      metrics={[
        {
          label: "سفارش‌ها در ۷ روز گذشته",
          value: number.format(snapshot.orderCount),
        },
        {
          label: "پرداخت‌های ثبت‌شده در ۷ روز گذشته",
          value: money(snapshot.appliedPaymentToman),
        },
        {
          label: "مشتریان جدید در ۷ روز گذشته",
          value: number.format(snapshot.newCustomerCount),
        },
        {
          label: "درخواست‌های پشتیبانی باز",
          value: number.format(snapshot.openTicketCount),
        },
      ]}
      orders={snapshot.recentOrders.map((order) => ({
        href: `/admin/orders/${order.id}`,
        number: number.format(order.number),
        date: faDateTimeFormatter.format(order.createdAt),
        status: labels.orders.status[order.status],
        total: money(order.payableToman),
      }))}
    />
  );
}
