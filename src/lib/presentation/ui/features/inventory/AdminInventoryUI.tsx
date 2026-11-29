import Link from "next/link";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";

export interface InventoryRowView {
  id: string;
  name: string;
  sku: string;
  onHand: string;
  reserved: string;
  available: string;
  low: boolean;
}

export interface InventoryAdjustmentView {
  id: string;
  sku: string;
  actor: string;
  delta: string;
  balance: string;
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
      {items.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="space-y-3 rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-semibold">{item.name}</h2>
                {item.low && (
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-950">
                    {t.low}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                <bdi dir="ltr">{item.sku}</bdi>
              </p>
              <dl className="grid grid-cols-3 gap-2 text-sm">
                {[
                  [t.onHand, item.onHand],
                  [t.reserved, item.reserved],
                  [t.available, item.available],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
      {adjustments.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-bold">{t.history}</h2>
          <ul className="divide-y rounded-xl border bg-card">
            {adjustments.map((item) => (
              <li key={item.id} className="space-y-2 p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">
                    <bdi dir="ltr">{item.sku}</bdi> · <bdi>{item.delta}</bdi>
                  </span>
                  <span className="text-muted-foreground">{item.date}</span>
                </div>
                <p>{item.reason}</p>
                <p className="break-all text-muted-foreground">
                  <bdi>{item.actor}</bdi> · {t.balance} {item.balance}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
