import type { Metadata } from "next";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreCartPage from "@/lib/presentation/ui/features/cart/StoreCartPage";

export const metadata: Metadata = {
  title: getDictionary().cart.title,
  robots: { index: false, follow: false },
};

export default function CartRoute() {
  return <StoreCartPage />;
}
