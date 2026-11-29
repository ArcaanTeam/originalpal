import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import {
  listEligibleReturnLines,
  readCustomerOrder,
  readGuestOrder,
} from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { isDemoPaymentEnabled } from "@/lib/infrastructure/payment/demoPaymentDependencies";
import { getZarinpalSandboxConfig } from "@/lib/infrastructure/payment/zarinpalSandboxDependencies";
import {
  guestCartCookie,
  parseGuestCartToken,
} from "@/lib/presentation/http/cart/guestCartCookie";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import RequestReturn from "@/lib/presentation/ui/features/customer/RequestReturn";
import DemoPayment from "./DemoPayment";
import GuestOrderTrackingUI from "./GuestOrderTrackingUI";
import ZarinpalPayment from "./ZarinpalPayment";

const dictionary = getDictionary();
const numbers = new Intl.NumberFormat("fa-IR");

export default async function GuestOrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ payment?: string | string[] }>;
}) {
  await connection();
  const [{ id }, jar, query] = await Promise.all([
    params,
    cookies(),
    searchParams,
  ]);
  if (!z.uuid().safeParse(id).success) notFound();
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  const guestOrder = await readGuestOrder(
    parseGuestCartToken(jar.get(guestCartCookie)?.value),
    id,
  ).catch((error: unknown) => {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    )
      return null;
    throw error;
  });
  const order =
    guestOrder ?? (customer ? await readCustomerOrder(customer.id, id) : null);
  if (!order) notFound();
  const returnLines =
    customer && !guestOrder && order.status === "delivered"
      ? await listEligibleReturnLines(customer.id, id)
      : null;
  const pending = order.status === "pending_payment";
  const result = z
    .enum(["cancelled", "unconfirmed", "review"])
    .safeParse(query.payment);
  const paymentNotice =
    result.success && (pending || result.data === "review")
      ? dictionary.orders.sandboxPayment[result.data]
      : undefined;
  const canPay =
    pending && order.payableToman !== "0" && query.payment !== "review";
  const sandbox = canPay && getZarinpalSandboxConfig();
  const demo = canPay && !sandbox && isDemoPaymentEnabled();

  return (
    <GuestOrderTrackingUI
      returnActions={
        returnLines && (
          <section className="space-y-3" aria-labelledby="return-section">
            <h2 id="return-section" className="font-bold">
              {dictionary.returns.title}
            </h2>
            {returnLines.map((line) => (
              <RequestReturn
                key={line.variantId}
                orderId={id}
                variantId={line.variantId}
                productName={line.name}
                available={line.quantity}
              />
            ))}
            <Link
              href="/store/account/returns"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
            >
              {dictionary.returns.history}
            </Link>
          </section>
        )
      }
      paymentNotice={paymentNotice}
      payment={
        sandbox ? (
          <ZarinpalPayment
            key={id}
            orderId={id}
            translations={dictionary.orders.sandboxPayment}
          />
        ) : demo ? (
          <DemoPayment
            key={id}
            orderId={id}
            translations={dictionary.orders.demoPayment}
          />
        ) : undefined
      }
      translations={{
        ...dictionary.orders,
        backToStore: dictionary.store.backToStore,
      }}
      number={numbers.format(order.number)}
      status={dictionary.orders.status[order.status]}
      payable={`${numbers.format(BigInt(order.payableToman))} ${dictionary.store.toman}`}
      date={faDateTimeFormatter.format(order.createdAt)}
      expiry={
        order.status === "pending_payment"
          ? faDateTimeFormatter.format(order.reservationExpiresAt)
          : null
      }
      carrier={order.carrier}
      trackingCode={order.trackingCode}
    />
  );
}
