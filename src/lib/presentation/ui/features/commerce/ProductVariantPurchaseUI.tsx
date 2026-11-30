import type { ReactNode } from "react";
import StoreProductAvailability, {
  type StoreProductAvailabilityView,
} from "./StoreProductAvailability";

export interface ProductVariantView {
  id: string;
  sku: string;
  label: string;
  priceLabel: string;
  listPriceLabel?: string;
  availability: StoreProductAvailabilityView;
}

export default function ProductVariantPurchaseUI({
  variants,
  selection,
  onSelect,
  action,
  labels,
}: {
  variants: readonly ProductVariantView[];
  selection: ProductVariantView;
  onSelect: (id: string) => void;
  action?: ReactNode;
  labels: { sku: string; variant: string };
}) {
  return (
    <div className="mt-6">
      {variants.length > 1 && (
        <label className="block text-sm font-semibold">
          {labels.variant}
          <select
            className="mt-2 block min-h-11 w-full rounded-xl border border-[#d7ddd8] bg-white px-3"
            value={selection.id}
            onChange={(event) => onSelect(event.target.value)}
          >
            {variants.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      <div aria-live="polite" className="mt-3 space-y-2">
        <p className="text-xs font-semibold text-[#68756e]">
          {labels.sku} <bdi dir="ltr">{selection.sku}</bdi>
        </p>
        <p className="text-xl font-black text-[#173a30]">
          {selection.priceLabel}
        </p>
        {selection.listPriceLabel && (
          <del className="block text-xs text-[#68756e]">
            {selection.listPriceLabel}
          </del>
        )}
        <StoreProductAvailability availability={selection.availability} />
      </div>
      {action}
    </div>
  );
}
