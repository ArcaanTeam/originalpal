import Link from "next/link";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
import { Input } from "@/lib/presentation/ui/components/ui/input";

export interface InventoryRowView {
  id: string;
  name: string;
  sku: string;
  onHand: string;
  reserved: string;
  available: string;
  raw: { onHand: number; reserved: number; available: number };
  low: boolean;
}

export interface InventoryAdjustmentView {
  id: string;
  sku: string;
  actor: string;
  delta: string;
  balance: string;
  raw: { delta: number; balance: number; date: number };
  reason: string;
  date: string;
}

interface InventoryUIProps {
  items: InventoryRowView[];
  adjustments: InventoryAdjustmentView[];
  translations: Record<
    | "title"
    | "catalog"
    | "empty"
    | "variant"
    | "delta"
    | "reason"
    | "save"
    | "onHand"
    | "reserved"
    | "available"
    | "low"
    | "history"
    | "balance"
    | "deltaHint"
    | "select",
    string
  >;
  error: string | null;
  isSaving: boolean;
  onSubmit: (fields: {
    variantId: string;
    delta: string;
    reason: string;
  }) => Promise<boolean>;
}

export default function AdminInventoryUI({
  items,
  adjustments,
  translations: t,
  error,
  isSaving,
  onSubmit,
}: InventoryUIProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-8">
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 w-fit items-center font-semibold text-brand hover:underline"
      >
        {t.catalog}
      </Link>
      <h1 className="text-2xl font-bold">{t.title}</h1>
      {items.length === 0 ? (
        <p>{t.empty}</p>
      ) : (
        <form
          className="rounded-xl border bg-card p-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            if (
              await onSubmit({
                variantId: String(data.get("variantId") ?? ""),
                delta: String(data.get("delta") ?? ""),
                reason: String(data.get("reason") ?? ""),
              })
            )
              form.reset();
          }}
        >
          <fieldset disabled={isSaving} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2 text-sm">
              <label htmlFor="inventory-variant">{t.variant}</label>
              <select
                id="inventory-variant"
                name="variantId"
                required
                className="min-h-11 rounded-md border bg-field px-3"
              >
                <option value="">{t.select}</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.sku}
                  </option>
                ))}
              </select>
            </div>
            <label className="grid gap-2 text-sm">
              {t.delta}
              <Input
                name="delta"
                dir="ltr"
                inputMode="text"
                required
                maxLength={11}
                aria-describedby="inventory-delta-hint"
                className="min-h-11"
              />
              <span
                id="inventory-delta-hint"
                className="text-xs text-muted-foreground"
              >
                {t.deltaHint}
              </span>
            </label>
            <label className="grid gap-2 text-sm sm:col-span-2">
              {t.reason}
              <Input
                name="reason"
                required
                maxLength={300}
                className="min-h-11"
              />
            </label>
            {error && (
              <p
                role="alert"
                className="text-sm text-destructive sm:col-span-2"
              >
                {error}
              </p>
            )}
            <Button type="submit" className="min-h-11 justify-self-start">
              {t.save}
            </Button>
          </fieldset>
        </form>
      )}
      <CollectionTable
        label={t.title}
        empty={t.empty}
        columns={[
          { key: "name", label: "محصول", searchable: true, sortable: true },
          { key: "sku", label: "کد کالا", searchable: true, sortable: true },
          { key: "onHand", label: t.onHand, sortable: true },
          { key: "reserved", label: t.reserved, sortable: true },
          { key: "available", label: t.available, sortable: true },
          {
            key: "status",
            label: "وضعیت",
            sortable: true,
            options: [t.low, "عادی"].map((value) => ({ value, label: value })),
          },
        ]}
        rows={items.map((item) => ({
          id: item.id,
          values: {
            name: item.name,
            sku: item.sku,
            ...item.raw,
            status: item.low ? t.low : "عادی",
          },
          cells: {
            sku: <bdi>{item.sku}</bdi>,
            onHand: item.onHand,
            reserved: item.reserved,
            available: item.available,
          },
        }))}
      />
      <h2 className="text-lg font-bold">{t.history}</h2>
      <CollectionTable
        label={t.history}
        columns={[
          { key: "sku", label: "کد کالا", searchable: true, sortable: true },
          { key: "reason", label: t.reason, searchable: true },
          { key: "actor", label: "کاربر", searchable: true, sortable: true },
          { key: "delta", label: t.delta, sortable: true },
          { key: "balance", label: t.balance, sortable: true },
          { key: "date", label: "تاریخ", sortable: true },
        ]}
        rows={adjustments.map((item) => ({
          id: item.id,
          values: {
            sku: item.sku,
            reason: item.reason,
            actor: item.actor,
            ...item.raw,
          },
          cells: {
            sku: <bdi>{item.sku}</bdi>,
            delta: item.delta,
            balance: item.balance,
            date: item.date,
          },
        }))}
      />
    </main>
  );
}
