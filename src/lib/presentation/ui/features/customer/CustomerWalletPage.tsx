import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import { readWallet } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import CustomerWalletUI from "./CustomerWalletUI";

const pageSize = DEFAULT_PAGE_SIZE;
const maxPage = 50_000;
const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerWalletPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await connection();
  const [jar, query] = await Promise.all([cookies(), searchParams]);
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  if (!customer) redirect(customerSignInHref("/store/account/wallet"));

  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(maxPage)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const wallet = await readWallet(
    customer.id,
    (page - 1) * pageSize,
    pageSize + 1,
  );
  const labels = getDictionary();
  const money = (amount: string) =>
    `${number.format(BigInt(amount))} ${labels.store.toman}`;

  return (
    <CustomerWalletUI
      balance={money(wallet.balanceToman)}
      entries={wallet.credits.slice(0, pageSize).map((entry) => ({
        id: entry.id,
        orderHref: `/store/orders/${entry.orderId}`,
        orderNumber: number.format(entry.orderNumber),
        amount: money(entry.amountToman),
        balanceAfter: money(entry.balanceAfterToman),
        date: faDateTimeFormatter.format(entry.createdAt),
      }))}
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < maxPage && wallet.credits.length > pageSize
          ? `?page=${page + 1}`
          : undefined
      }
      translations={{
        ...labels.wallet,
        account: labels.customer.account,
        order: labels.orders.order,
      }}
    />
  );
}
