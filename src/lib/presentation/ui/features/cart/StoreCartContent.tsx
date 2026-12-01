import { Suspense } from "react";
import { isCustomerAuthEnabled } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import StoreHomeCatalogRail from "@/lib/presentation/ui/features/commerce/StoreHomeCatalogRail";
import StoreCartPage from "./StoreCartPage";

export default async function StoreCartContent() {
  const customer = await customerFromCookies();

  return (
    <StoreCartPage
      signInHref={
        !customer && isCustomerAuthEnabled()
          ? customerSignInHref("/store/cart")
          : undefined
      }
      recommendations={
        <Suspense>
          <StoreHomeCatalogRail kind="popular" />
        </Suspense>
      }
    />
  );
}
