"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { ShippingAddressSnapshot } from "@/lib/domain/order/order";
import type { OrderStatus } from "@/lib/domain/order/order";
import { guestCartKey } from "@/lib/presentation/data/feature/cart/useGuestCart";
import type { DeliveryQuoteDto } from "@/lib/presentation/data/feature/shipping/useDeliveryQuote";
import type { SaveCheckoutAddressResult } from "@/lib/presentation/http/order/checkoutAddressForm";
import {
  checkoutHref,
  checkoutStage,
} from "@/lib/presentation/http/payment/checkoutDestination";
import {
  formatMessage,
  getDictionary,
} from "@/lib/presentation/i18n/dictionary";
import { ReferenceSelect } from "@/lib/presentation/ui/components/ui/reference-select";
import { ApiClientError } from "@/lib/presentation/ui/feedback/api-error";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

const dictionary = getDictionary();
const labels = dictionary.shipping;
const numerals = new Intl.NumberFormat("fa-IR");
const inputStyle = "min-h-11 rounded-md border bg-white px-3";
type OrderResult = {
  id: string;
  number: number;
  status: OrderStatus;
  payableToman: string;
  reservationExpiresAt: string;
};

export default function CheckoutOrderForm({
  destination,
  quote,
  initialAddress,
  customerContact,
  saveAddress,
}: {
  destination: { province: string; city: string; couponCode?: string };
  quote: DeliveryQuoteDto;
  saveAddress?: (form: FormData) => Promise<SaveCheckoutAddressResult>;
  initialAddress?: ShippingAddressSnapshot;
  customerContact?: Pick<ShippingAddressSnapshot, "recipient" | "mobile">;
}) {
  const client = useQueryClient();
  const router = useRouter();
  const reference = useRef<{ key: string; id: string } | undefined>(undefined);
  const [result, setResult] = useState<OrderResult>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  const [savingAddress, setSavingAddress] = useState(false);
  const [addressResult, setAddressResult] =
    useState<SaveCheckoutAddressResult>();

  async function rememberAddress(form: HTMLFormElement) {
    if (!saveAddress || savingAddress || pending) return;
    const data = new FormData(form);
    data.set("province", destination.province);
    data.set("city", destination.city);
    setSavingAddress(true);
    setAddressResult(undefined);
    try {
      setAddressResult(await saveAddress(data));
    } catch {
      setAddressResult("failed");
    } finally {
      setSavingAddress(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || savingAddress) return;
    const fields = new FormData(event.currentTarget);
    const field = (name: string) => String(fields.get(name) ?? "").trim();
    const method = quote.methods.find(
      (option) => option.method === field("method"),
    );
    if (!method) return;
    const payload = {
      address: {
        province: destination.province,
        city: destination.city,
        recipient: field("recipient"),
        mobile: field("mobile"),
        postalCode: field("postalCode"),
        addressLine: field("addressLine"),
      },
      shippingSelection: {
        method: method.method,
        expectedPriceToman: method.priceToman,
      },
      expectedItemsTotalToman: quote.itemsTotalToman,
      expectedPayableToman: method.payableToman,
      couponCode: destination.couponCode,
      acknowledged: fields.has("acknowledged"),
    };
    const key = JSON.stringify(payload);
    if (reference.current?.key !== key)
      reference.current = { key, id: crypto.randomUUID() };
    setError(undefined);
    setPending(true);
    try {
      const response = await requestJson<OrderResult>(
        "/api/store/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, id: reference.current.id }),
        },
        { toastOnError: false },
      );
      setResult(response);
      void client.invalidateQueries({ queryKey: guestCartKey });
      router.replace(checkoutHref(response.id, checkoutStage(response.status)));
    } catch (error) {
      const reason =
        error instanceof ApiClientError ? error.body.reason : undefined;
      setError(
        (reason && dictionary.errors.reasons[reason]) || labels.submitError,
      );
    } finally {
      setPending(false);
    }
  }

  if (result)
    return (
      <section
        aria-live="polite"
        className="space-y-2 rounded-xl border bg-white p-4"
      >
        <h2 className="font-bold">
          {formatMessage(labels.orderSaved, {
            number: numerals.format(result.number),
          })}
        </h2>
        <p>
          {result.status === "cancelled"
            ? labels.orderExpired
            : result.payableToman === "0"
              ? labels.orderNoPaymentDue
              : labels.orderPending}
        </p>
        <Link
          href={checkoutHref(result.id, checkoutStage(result.status))}
          className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline"
        >
          {result.status === "pending_payment"
            ? dictionary.checkout.payment
            : dictionary.orders.track}
        </Link>
      </section>
    );

  return (
    <form className="rounded-xl border bg-white p-4" onSubmit={submit}>
      <fieldset
        disabled={pending || savingAddress}
        className="grid gap-4 sm:grid-cols-2"
      >
        <ReferenceSelect
          label={labels.methodSelect}
          name="method"
          required
          disabled={pending || savingAddress}
          defaultValue={quote.methods[0]?.method}
          options={quote.methods.map(({ method, label }) => ({
            value: method,
            label,
          }))}
        />
        <label className="grid gap-2 text-sm">
          {labels.recipient}
          <input
            required
            name="recipient"
            defaultValue={
              initialAddress?.recipient ?? customerContact?.recipient
            }
            maxLength={120}
            autoComplete="name"
            className={inputStyle}
          />
        </label>
        <label className="grid gap-2 text-sm">
          {labels.mobile}
          <input
            required
            name="mobile"
            defaultValue={initialAddress?.mobile ?? customerContact?.mobile}
            maxLength={11}
            dir="ltr"
            inputMode="tel"
            autoComplete="tel-national"
            className={inputStyle}
          />
        </label>
        <label className="grid gap-2 text-sm">
          {labels.postalCode}
          <input
            required
            name="postalCode"
            defaultValue={initialAddress?.postalCode}
            maxLength={10}
            dir="ltr"
            inputMode="numeric"
            autoComplete="postal-code"
            className={inputStyle}
          />
        </label>
        <label className="grid gap-2 text-sm sm:col-span-2">
          {labels.addressLine}
          <textarea
            required
            name="addressLine"
            defaultValue={initialAddress?.addressLine}
            maxLength={500}
            autoComplete="street-address"
            className={inputStyle}
          />
        </label>
        {saveAddress && !initialAddress && (
          <div className="space-y-2 rounded-lg border p-3 sm:col-span-2">
            {addressResult === "saved" ? (
              <p role="status" className="text-sm text-[#087e68]">
                {labels.addressSaveStatus.saved}
              </p>
            ) : (
              <>
                <label className="grid gap-2 text-sm">
                  {labels.addressLabel}
                  <input name="label" maxLength={80} className={inputStyle} />
                </label>
                {addressResult && (
                  <p role="alert" className="text-sm text-red-700">
                    {labels.addressSaveStatus[addressResult]}
                  </p>
                )}
                <button
                  type="button"
                  onClick={(event) => {
                    const form = event.currentTarget.form;
                    if (form) void rememberAddress(form);
                  }}
                  className="min-h-11 rounded-lg border px-3 text-sm font-semibold text-[#087e68] disabled:opacity-60"
                >
                  {savingAddress ? labels.loading : labels.saveAddress}
                </button>
              </>
            )}
          </div>
        )}
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input required type="checkbox" name="acknowledged" />
          {labels.acknowledge}
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700 sm:col-span-2">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="min-h-11 justify-self-start rounded-lg bg-[#087e68] px-4 text-sm font-bold text-white disabled:opacity-60"
        >
          {pending ? labels.loading : labels.submitOrder}
        </button>
      </fieldset>
    </form>
  );
}
