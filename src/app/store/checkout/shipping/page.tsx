import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { isCustomerAuthEnabled } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { isGuestOrderSubmissionEnabled } from "@/lib/infrastructure/env";
import { listCustomerAddresses } from "@/lib/infrastructure/persistence/customer/drizzleCustomerAddresses";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import PendingCheckoutOrders from "@/lib/presentation/ui/features/order/PendingCheckoutOrders";
import CheckoutShippingPage from "@/lib/presentation/ui/features/shipping/CheckoutShippingPage";
import { saveCheckoutAddress } from "./actions";

export const metadata: Metadata = {
  title: getDictionary().shipping.title,
  robots: { index: false, follow: false },
};

async function Content() {
  await connection();
  const customer = await customerFromCookies();
  const addresses = customer ? await listCustomerAddresses(customer.id) : [];
  return (
    <CheckoutShippingPage
      addresses={addresses}
      signInHref={
        !customer && isCustomerAuthEnabled()
          ? customerSignInHref("/store/checkout/shipping")
          : undefined
      }
      saveAddress={customer ? saveCheckoutAddress : undefined}
      customerContact={
        customer
          ? { recipient: customer.displayName ?? "", mobile: customer.mobile }
          : undefined
      }
      orderSubmissionEnabled={isGuestOrderSubmissionEnabled()}
    />
  );
}

export default function CheckoutShippingRoute() {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().shipping.loading} />}
    >
      <Suspense>
        <PendingCheckoutOrders />
      </Suspense>
      <Content />
    </Suspense>
  );
}
