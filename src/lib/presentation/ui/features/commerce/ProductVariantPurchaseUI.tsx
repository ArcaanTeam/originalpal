import type { ReactNode } from "react";
import { ReferenceSelect } from "@/lib/presentation/ui/components/ui/reference-select";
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
        <ReferenceSelect
          label={labels.variant}
          value={selection.id}
          required
          onChange={(id) => {
            if (id) onSelect(id);
          }}
          options={variants.map(({ id, label, sku }) => ({
            value: id,
            label,
            hint: sku,
          }))}
        />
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
