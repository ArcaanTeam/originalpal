"use client";

import { useState } from "react";
import {
  useAdminDeliveryRates,
  type DeliveryRateDto,
} from "@/lib/presentation/data/feature/shipping/useAdminDeliveryRates";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminDeliveryRatesUI, {
  type DeliveryRateFormView,
} from "./AdminDeliveryRatesUI";

const dictionary = getDictionary();
const labels = dictionary.shipping;
const numbers = new Intl.NumberFormat("fa-IR");
const id = (rate: Pick<DeliveryRateDto, "method" | "province" | "city">) =>
  JSON.stringify([rate.method, rate.province, rate.city]);

function number(value: string) {
  const digits = value
    .trim()
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}

export default function AdminDeliveryRatesPage() {
  const { data, failed, retry, save, saving } = useAdminDeliveryRates();
  const [selected, setSelected] = useState<DeliveryRateFormView>();
  const [error, setError] = useState<string | null>(null);

  if (!data && !failed) return <LoadingIndicator label={labels.loading} />;

  if (!data) {
    return (
      <div className="flex items-center gap-4 p-4">
        <p role="alert">{labels.error}</p>
        <Button variant="outline" onClick={retry}>
          {dictionary.products.retry}
        </Button>
      </div>
    );
  }

  return (
    <AdminDeliveryRatesUI
      translations={labels}
      initial={selected}
      error={error}
      pending={saving}
      rows={data.rates.map((rate) => ({
        id: id(rate),
        title: `${rate.label} (${rate.method})`,
        destination:
          [rate.province, rate.city].filter(Boolean).join(" / ") ||
          labels.allDestinations,
        rawPrice: rate.priceToman,
        price: `${numbers.format(rate.priceToman)} ${dictionary.store.toman}`,
        active: rate.active,
      }))}
      onNew={() => {
        setSelected(undefined);
        setError(null);
      }}
      onEdit={(key) => {
        const rate = data.rates.find((candidate) => id(candidate) === key);
        if (!rate) return;
        setError(null);
        setSelected({
          ...rate,
          province: rate.province ?? "",
          city: rate.city ?? "",
          priceToman: String(rate.priceToman),
          freeAtToman:
            rate.freeAtToman === null ? "" : String(rate.freeAtToman),
          etaDays: String(rate.etaDays),
        });
      }}
      onSave={async (fields) => {
        setError(null);
        const input = {
          ...fields,
          province: fields.province.trim() || null,
          city: fields.city.trim() || null,
          priceToman: number(fields.priceToman),
          freeAtToman: fields.freeAtToman.trim()
            ? number(fields.freeAtToman)
            : null,
          etaDays: number(fields.etaDays),
        };
        if (
          !/^[a-z0-9-]+$/i.test(input.method.trim()) ||
          !input.label.trim() ||
          (input.city && !input.province) ||
          !Number.isSafeInteger(input.priceToman) ||
          (input.freeAtToman !== null &&
            !Number.isSafeInteger(input.freeAtToman)) ||
          !Number.isInteger(input.etaDays) ||
          input.etaDays < 1 ||
          input.etaDays > 365
        ) {
          setError(labels.invalidRate);
          return;
        }
        try {
          await save(input);
        } catch {
          setError(labels.saveError);
        }
      }}
    />
  );
}
