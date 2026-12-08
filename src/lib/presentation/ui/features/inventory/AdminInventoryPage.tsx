"use client";

import { useRef, useState } from "react";
import useAdminInventory from "@/lib/presentation/data/feature/inventory/useAdminInventory";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminInventoryUI from "./AdminInventoryUI";

const labels = getDictionary().inventory;
const numbers = new Intl.NumberFormat("fa-IR");
const deltaFormat = new Intl.NumberFormat("fa-IR", { signDisplay: "always" });

export default function AdminInventoryPage() {
  const { data, failed, retry, save, saving } = useAdminInventory();
  const pending = useRef<{ fingerprint: string; id: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (failed && !data)
    return (
      <div className="flex items-center gap-4 p-4">
        <p role="alert">{labels.loadError}</p>
        <Button variant="outline" onClick={retry}>
          {labels.retry}
        </Button>
      </div>
    );
  if (!data) return <LoadingIndicator label={labels.loading} />;

  const sku = new Map(data.items.map((item) => [item.variantId, item.sku]));

  return (
    <AdminInventoryUI
      translations={labels}
      error={error}
      isSaving={saving}
      items={data.items.map((item) => {
        const available = item.onHand - item.reserved;
        return {
          id: item.variantId,
          name: item.name,
          sku: item.sku,
          onHand: numbers.format(item.onHand),
          reserved: numbers.format(item.reserved),
          available: numbers.format(available),
          raw: { onHand: item.onHand, reserved: item.reserved, available },
          low: available <= item.lowThreshold,
        };
      })}
      adjustments={data.adjustments.map((item) => ({
        id: item.id,
        sku: sku.get(item.variantId) ?? item.variantId,
        actor: item.actorUsername ?? item.actorId,
        raw: {
          delta: item.delta,
          balance: item.balanceAfter,
          date: Date.parse(item.createdAt),
        },
        delta: deltaFormat.format(item.delta),
        balance: numbers.format(item.balanceAfter),
        reason: item.reason,
        date: faDateTimeFormatter.format(new Date(item.createdAt)),
      }))}
      onSubmit={async (fields) => {
        const digits = fields.delta
          .trim()
          .replace(/−/g, "-")
          .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
          .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
        const delta = Number(digits);
        const reason = fields.reason.trim();
        if (
          !/^[+-]?\d+$/.test(digits) ||
          !Number.isSafeInteger(delta) ||
          delta === 0 ||
          !reason ||
          !fields.variantId
        ) {
          setError(labels.invalid);
          return false;
        }
        setError(null);
        const input = { variantId: fields.variantId, delta, reason };
        const fingerprint = JSON.stringify(input);
        if (!pending.current || pending.current.fingerprint !== fingerprint) {
          pending.current = { fingerprint, id: crypto.randomUUID() };
        }
        try {
          await save({ ...input, id: pending.current.id });
          pending.current = null;
          return true;
        } catch {
          setError(labels.saveError);
          return false;
        }
      }}
    />
  );
}
