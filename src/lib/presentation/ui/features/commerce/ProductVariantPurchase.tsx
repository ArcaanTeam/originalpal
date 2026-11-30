"use client";

import { useState } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AddToGuestCart from "@/lib/presentation/ui/features/cart/AddToGuestCart";
import ProductVariantPurchaseUI, {
  type ProductVariantView,
} from "./ProductVariantPurchaseUI";

export default function ProductVariantPurchase({
  variants,
}: {
  variants: readonly ProductVariantView[];
}) {
  const [selectedId, setSelectedId] = useState(variants[0]?.id);
  const selection = variants.find(({ id }) => id === selectedId) ?? variants[0];
  if (!selection) return null;

  return (
    <ProductVariantPurchaseUI
      variants={variants}
      selection={selection}
      onSelect={setSelectedId}
      labels={getDictionary().store}
      action={
        selection.availability.available ? (
          <AddToGuestCart key={selection.id} variantId={selection.id} />
        ) : undefined
      }
    />
  );
}
