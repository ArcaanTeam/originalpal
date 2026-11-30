"use client";

import { useState } from "react";
import type { ShippingAddressSnapshot } from "@/lib/domain/order/order";
import useDeliveryQuote from "@/lib/presentation/data/feature/shipping/useDeliveryQuote";
import type { SaveCheckoutAddressResult } from "@/lib/presentation/http/order/checkoutAddressForm";
import {
  formatMessage,
  getDictionary,
} from "@/lib/presentation/i18n/dictionary";
import { ApiClientError } from "@/lib/presentation/ui/feedback/api-error";
import CheckoutOrderForm from "./CheckoutOrderForm";
import CheckoutShippingUI from "./CheckoutShippingUI";

const dictionary = getDictionary();
const labels = dictionary.shipping;
const numbers = new Intl.NumberFormat("fa-IR");
const money = (value: string) =>
  `${numbers.format(BigInt(value))} ${dictionary.store.toman}`;

export default function CheckoutShippingPage({
  orderSubmissionEnabled,
  addresses,
  customerContact,
  saveAddress,
  signInHref,
}: {
  orderSubmissionEnabled: boolean;
  signInHref?: string;
  saveAddress?: (form: FormData) => Promise<SaveCheckoutAddressResult>;
  customerContact?: Pick<ShippingAddressSnapshot, "recipient" | "mobile">;
  addresses: {
    id: string;
    label: string;
    isDefault: boolean;
    address: ShippingAddressSnapshot;
  }[];
}) {
  const [destination, setDestination] = useState<{
    province: string;
    city: string;
    couponCode?: string;
  }>();
  const [selectedId, setSelectedId] = useState(
    () => addresses.find(({ isDefault }) => isDefault)?.id ?? "",
  );
  const selected = addresses.find(({ id }) => id === selectedId)?.address;
  const quote = useDeliveryQuote();
  const reason =
    quote.error instanceof ApiClientError ? quote.error.body.reason : null;
  return (
    <CheckoutShippingUI
      translations={labels}
      signInHref={signInHref}
      selectedAddress={selected}
      savedAddresses={addresses.map(({ id, label, address }) => ({
        id,
        label: `${label} · ${address.city}`,
      }))}
      selectedAddressId={selectedId}
      onSelectAddress={(id) => {
        setSelectedId(id);
        quote.reset();
      }}
      error={
        quote.isError
          ? (reason && dictionary.errors.reasons[reason]) || labels.error
          : null
      }
      pending={quote.isPending}
      onChange={() => {
        if (quote.data || quote.error) quote.reset();
      }}
      onQuote={(input) => {
        setDestination(input);
        quote.mutate(input);
      }}
      orderForm={
        orderSubmissionEnabled && destination && quote.data?.methods.length ? (
          <CheckoutOrderForm
            destination={destination}
            customerContact={customerContact}
            saveAddress={saveAddress}
            quote={quote.data}
            initialAddress={
              selected?.province === destination.province &&
              selected.city === destination.city
                ? selected
                : undefined
            }
          />
        ) : undefined
      }
      methods={quote.data?.methods.map((method) => ({
        id: method.method,
        label: method.label,
        price: money(method.priceToman),
        total: money(method.payableToman),
        discount: method.discountToman
          ? money(method.discountToman)
          : undefined,
        eta: formatMessage(labels.eta, {
          days: numbers.format(method.etaDays),
        }),
      }))}
    />
  );
}
