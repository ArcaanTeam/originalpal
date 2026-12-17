import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import { canReadOrderReceipt } from "@/lib/domain/order/receipt";
import {
  listEligibleReturnLines,
  readCustomerOrder,
  readAppliedOrderPayment,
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
import {
  checkoutHref,
  checkoutNotice,
  checkoutStage,
  type CheckoutStage,
} from "@/lib/presentation/http/payment/checkoutDestination";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import CustomerAccountFrame from "@/lib/presentation/ui/features/customer/CustomerAccountFrame";
import RequestReturn from "@/lib/presentation/ui/features/customer/RequestReturn";
import CancelPendingOrder from "./CancelPendingOrder";
import CheckoutProgress from "./CheckoutProgress";
import DemoPayment from "./DemoPayment";
import GuestOrderTrackingUI from "./GuestOrderTrackingUI";
import { Invoice } from "./OrderPaper";
import PrintReceiptButton from "./PrintReceiptButton";
import ZarinpalPayment from "./ZarinpalPayment";

const dictionary = getDictionary();
const numbers = new Intl.NumberFormat("fa-IR");
const money = (amount: bigint) =>
  `${numbers.format(amount)} ${dictionary.store.toman}`;

export default async function GuestOrderTrackingPage({
  params,
  searchParams,
  checkoutView,
  receiptMode = false,
}: {
  params?: Promise<{ id: string }>;
  searchParams: Promise<{
    payment?: string | string[];
    order?: string | string[];
  }>;
  checkoutView?: CheckoutStage;
  receiptMode?: boolean;
}) {
  await connection();
  const [route, jar, query] = await Promise.all([
    params,
    cookies(),
    searchParams,
  ]);
  const requestedId = checkoutView ? query.order : route?.id;
  if (checkoutView && !requestedId) redirect("/store/cart");
  const parsedId = z.uuid().safeParse(requestedId);
  if (!parsedId.success) notFound();
  const id = parsedId.data;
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
  const receiptReady = canReadOrderReceipt(order.status);
  if (receiptMode && !receiptReady) notFound();
  const notice = checkoutNotice(query.payment);
  if (checkoutView) {
    const stage = checkoutStage(order.status, notice);
    if (checkoutView !== stage) redirect(checkoutHref(id, stage, notice));
  }
  const paymentReceipt =
    receiptReady && (receiptMode || checkoutView === "success")
      ? await readAppliedOrderPayment(id)
      : null;
  const returnLines =
    !checkoutView &&
    !receiptMode &&
    customer &&
    !guestOrder &&
    order.status === "delivered"
      ? await listEligibleReturnLines(customer.id, id)
      : null;
  const pending = order.status === "pending_payment";
  const paymentNotice =
    notice && (pending || (!checkoutView && notice === "review"))
      ? dictionary.orders.sandboxPayment[notice]
      : checkoutView === "failed"
        ? dictionary.checkout.expired
        : checkoutView === "success"
          ? dictionary.checkout.confirmed
          : undefined;
  const canPay =
    pending &&
    order.payableToman !== "0" &&
    notice !== "review" &&
    checkoutView !== "failed";
  const sandbox = canPay && getZarinpalSandboxConfig();
  const demo = canPay && !sandbox && isDemoPaymentEnabled();

  const content = (
    <GuestOrderTrackingUI
      outcome={
        checkoutView === "success" || checkoutView === "failed"
          ? checkoutView
          : undefined
      }
      progress={
        checkoutView && (
          <CheckoutProgress
            current={checkoutView === "failed" ? "payment" : checkoutView}
          />
        )
      }
      paymentDetails={
        paymentReceipt && (
          <section
            aria-labelledby="applied-payment-title"
            className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-5"
          >
            <h2 id="applied-payment-title" className="font-bold">
              جزئیات پرداخت
            </h2>
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 text-sm">
              <dt>شناسه پرداخت</dt>
              <dd className="min-w-0 wrap-anywhere">
                <bdi>{paymentReceipt.reference}</bdi>
              </dd>
              <dt>روش پرداخت</dt>
              <dd>
                {paymentReceipt.provider === "fake" ||
                paymentReceipt.provider === "preview"
                  ? "پرداخت آزمایشی"
                  : "پرداخت آنلاین"}
              </dd>
              <dt>زمان تأیید</dt>
              <dd>{faDateTimeFormatter.format(paymentReceipt.recordedAt)}</dd>
              <dt>مبلغ پرداخت‌شده</dt>
              <dd>{money(BigInt(paymentReceipt.amountToman))}</dd>
            </dl>
          </section>
        )
      }
      heading={
        receiptMode
          ? dictionary.orders.receiptTitle
          : checkoutView
            ? dictionary.checkout[checkoutView]
            : undefined
      }
      backLink={
        receiptMode
          ? { href: `/store/orders/${id}`, label: dictionary.orders.track }
          : undefined
      }
      orderAction={
        receiptMode ? (
          <>
            <PrintReceiptButton label={dictionary.orders.printReceipt} />
            <div className="hidden print:block">
              <Invoice order={order} reference={paymentReceipt?.reference} />
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-x-4 print:hidden">
            {checkoutView && (
              <Link
                href={`/store/orders/${id}`}
                className="inline-flex min-h-11 items-center rounded-xl border border-brand px-4 font-semibold text-brand hover:bg-hover"
              >
                {dictionary.orders.track}
              </Link>
            )}
            {checkoutView === "failed" && pending && notice !== "review" && (
              <Link
                href={checkoutHref(id, "payment")}
                className="inline-flex min-h-11 items-center rounded-xl bg-[#087e68] px-4 font-semibold text-white hover:bg-[#076957]"
              >
                {dictionary.checkout.retry}
              </Link>
            )}
            {!checkoutView && pending && (
              <CancelPendingOrder
                orderId={id}
                translations={dictionary.orders.cancellation}
              />
            )}
            {receiptReady && (
              <Link
                href={`/store/orders/${id}/receipt`}
                className="inline-flex min-h-11 items-center rounded-xl border border-brand px-4 font-semibold text-brand hover:bg-hover"
              >
                {dictionary.orders.receiptTitle}
              </Link>
            )}
          </div>
        )
      }
      returnActions={
        returnLines && (
          <section className="space-y-3" aria-labelledby="return-section">
            <h2 id="return-section" className="scroll-mt-24 font-bold">
              {dictionary.returns.title}
            </h2>
            <p className="text-sm text-[#58665f]">
              {dictionary.returns.window}
            </p>
            {returnLines.length === 0 && (
              <p className="text-sm text-[#58665f]">
                {dictionary.returns.noEligibleLines}
              </p>
            )}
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
        ) : checkoutView === "payment" && canPay ? (
          <p>{dictionary.checkout.unavailable}</p>
        ) : undefined
      }
      translations={{
        ...dictionary.orders,
        backToStore: dictionary.store.backToStore,
      }}
      number={numbers.format(order.number)}
      status={dictionary.orders.status[order.status]}
      payable={money(BigInt(order.payableToman))}
      subtotal={money(BigInt(order.itemsTotalToman))}
      delivery={checkoutView === "failed" ? undefined : order.address}
      timeline={
        checkoutView || receiptMode
          ? []
          : order.fulfillment.map(({ status, createdAt }) => ({
              status,
              label: dictionary.orders.status[status],
              date: faDateTimeFormatter.format(createdAt),
              dateTime: createdAt.toISOString(),
            }))
      }
      deliveryLabels={dictionary.shipping}
      discount={
        order.discountToman !== "0" ? money(BigInt(order.discountToman)) : null
      }
      shipping={{
        label: order.shipping.label,
        price: money(BigInt(order.shipping.priceToman)),
      }}
      lines={order.lines.map(({ variantId, name, quantity, priceToman }) => ({
        variantId,
        name,
        quantity: numbers.format(quantity),
        unitPrice: money(BigInt(priceToman)),
        lineTotal: money(BigInt(priceToman) * BigInt(quantity)),
      }))}
      date={faDateTimeFormatter.format(order.createdAt)}
      expiry={
        order.status === "pending_payment"
          ? faDateTimeFormatter.format(order.reservationExpiresAt)
          : null
      }
      carrier={receiptMode ? null : order.carrier}
      trackingCode={receiptMode ? null : order.trackingCode}
    />
  );
  return customer && !guestOrder && !checkoutView && !receiptMode ? (
    <CustomerAccountFrame>{content}</CustomerAccountFrame>
  ) : (
    content
  );
}
