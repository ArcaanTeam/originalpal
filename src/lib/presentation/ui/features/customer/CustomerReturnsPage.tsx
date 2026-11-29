import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { listCustomerReturns } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import CustomerReturnsUI from "./CustomerReturnsUI";

const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerReturnsPage() {
  await connection();
  const jar = await cookies();
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  if (!customer) redirect("/store/account/profile");

  const labels = getDictionary();
  const rows = await listCustomerReturns(customer.id);
  return (
    <CustomerReturnsUI
      items={rows.map((row) => ({
        ...row,
        orderNumber: number.format(row.orderNumber),
        quantity: number.format(row.quantity),
        status: labels.returns.status[row.status],
        walletRefund:
          row.walletRefundToman === null
            ? undefined
            : `${number.format(BigInt(row.walletRefundToman))} ${labels.store.toman}`,
        createdAt: faDateTimeFormatter.format(row.createdAt),
      }))}
      translations={{
        ...labels.returns,
        account: labels.customer.account,
        order: labels.orders.order,
      }}
    />
  );
}
