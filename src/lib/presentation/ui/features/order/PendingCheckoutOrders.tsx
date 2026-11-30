import { cookies } from "next/headers";
import { connection } from "next/server";
import { readRecoverableCheckoutOrders } from "@/lib/infrastructure/container";
import {
  guestCartCookie,
  parseGuestCartToken,
} from "@/lib/presentation/http/cart/guestCartCookie";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import PendingCheckoutOrdersUI from "./PendingCheckoutOrdersUI";

const numbers = new Intl.NumberFormat("fa-IR");

export default async function PendingCheckoutOrders() {
  await connection();
  const [jar, customer] = await Promise.all([cookies(), customerFromCookies()]);
  const cartId = parseGuestCartToken(jar.get(guestCartCookie)?.value);
  if (!cartId && !customer) return null;

  const rows = await readRecoverableCheckoutOrders({
    cartId,
    customerId: customer?.id,
  });
  const labels = getDictionary().orders;
  return (
    <PendingCheckoutOrdersUI
      orders={rows.map(({ id, number, expiresAt }) => ({
        id,
        label: numbers.format(number),
        expires: labels.expiry + " " + faDateTimeFormatter.format(expiresAt),
        expiresAt: expiresAt.toISOString(),
      }))}
      translations={{
        title: labels.pendingOrders,
        payment: labels.continuePayment,
        order: labels.order,
      }}
    />
  );
}
