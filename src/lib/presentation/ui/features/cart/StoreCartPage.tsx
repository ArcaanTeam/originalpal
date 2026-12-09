"use client";

import type { ReactNode } from "react";
import {
  useChangeGuestCart,
  useGuestCart,
} from "@/lib/presentation/data/feature/cart/useGuestCart";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import StoreCartUI from "./StoreCartUI";

const dictionary = getDictionary();
const labels = dictionary.cart;
const formatter = new Intl.NumberFormat("fa-IR");
const toman = (value: number | string | bigint) =>
  `${formatter.format(BigInt(value))} ${dictionary.store.toman}`;

export default function StoreCartPage({
  recommendations,
  signInHref,
}: {
  recommendations?: ReactNode;
  signInHref?: string;
}) {
  const query = useGuestCart();
  const change = useChangeGuestCart();
  if (!query.data) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">{labels.title}</h1>
        {query.isError ? (
          <>
            <p role="alert">{labels.loadError}</p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="min-h-11 font-semibold text-brand underline"
            >
              {labels.retry}
            </button>
          </>
        ) : (
          <LoadingIndicator label={labels.loading} />
        )}
      </main>
    );
  }

  const intent =
    change.isPending && change.variables?.action === "set"
      ? change.variables
      : null;
  const pendingLine = query.data.lines.find(
    (line) => line.variantId === intent?.variantId,
  );
  const pendingTotal =
    intent && pendingLine?.product && pendingLine.lineTotalToman !== null
      ? BigInt(pendingLine.product.priceToman) * BigInt(intent.quantity)
      : null;
  const adjustment =
    pendingTotal !== null && pendingLine?.lineTotalToman
      ? pendingTotal - BigInt(pendingLine.lineTotalToman)
      : BigInt(0);
  const subtotal = BigInt(query.data.subtotalToman) + adjustment;
  const lines = query.data.lines.flatMap((line) => {
    const quantity =
      intent?.variantId === line.variantId ? intent.quantity : line.quantity;
    const total =
      (line === pendingLine ? pendingTotal?.toString() : undefined) ??
      line.lineTotalToman;
    if (quantity === 0) return [];
    return [
      {
        id: line.variantId,
        name: line.product?.name ?? labels.unavailableItem,
        href: line.product
          ? `/store/product/${encodeURIComponent(line.product.slug)}`
          : null,
        quantity,
        sku: line.product?.sku,
        productId: line.product?.id,
        optionLabel: line.product?.optionLabel,
        unitPrice: line.product ? toman(line.product.priceToman) : null,
        total: total === null ? null : toman(total),
        warning:
          line.status === "available"
            ? null
            : line.status === "insufficient_stock"
              ? labels.insufficient
              : labels.unavailable,
      },
    ];
  });

  return (
    <StoreCartUI
      translations={labels}
      recommendations={recommendations}
      signInHref={signInHref}
      pending={change.isPending}
      subtotal={toman(subtotal)}
      lines={lines}
      onSet={(variantId, quantity) =>
        change.mutate({ action: "set", variantId, quantity })
      }
    />
  );
}
