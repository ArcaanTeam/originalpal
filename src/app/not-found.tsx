import { Suspense } from "react";
import StoreHeader from "@/lib/presentation/ui/features/commerce/StoreHeader";
import StoreNotFoundPage from "@/lib/presentation/ui/features/commerce/StoreNotFoundPage";

export default function NotFound() {
  return (
    <>
      <Suspense fallback={null}>
        <StoreHeader />
      </Suspense>
      <StoreNotFoundPage />
    </>
  );
}
