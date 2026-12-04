import { Button } from "@/lib/presentation/ui/components/ui/button";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
import { Input } from "@/lib/presentation/ui/components/ui/input";

export interface DeliveryRateFormView {
  method: string;
  label: string;
  province: string;
  city: string;
  priceToman: string;
  freeAtToman: string;
  etaDays: string;
  active: boolean;
}
interface RateView {
  id: string;
  title: string;
  destination: string;
  price: string;
  rawPrice: number;
  active: boolean;
}
interface Props {
  translations: Record<
    | "adminTitle"
    | "code"
    | "label"
    | "province"
    | "city"
    | "shippingPrice"
    | "freeThreshold"
    | "deliveryDays"
    | "active"
    | "inactive"
    | "save"
    | "new"
    | "edit",
    string
  >;
  rows: RateView[];
  initial?: DeliveryRateFormView;
  pending: boolean;
  error: string | null;
  onEdit: (id: string) => void;
  onNew: () => void;
  onSave: (values: DeliveryRateFormView) => void;
}
export default function AdminDeliveryRatesUI({
  translations: t,
  rows,
  initial,
  pending,
  error,
  onEdit,
  onNew,
  onSave,
}: Props) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t.adminTitle}</h1>
        {initial && (
          <Button variant="outline" onClick={onNew}>
            {t.new}
          </Button>
        )}
      </div>
      <form
        key={
          initial
            ? JSON.stringify([initial.method, initial.province, initial.city])
            : "new"
        }
        className="rounded-xl border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const field = (name: string) => String(data.get(name) ?? "");
          onSave({
            method: field("method"),
            label: field("label"),
            province: field("province"),
            city: field("city"),
            priceToman: field("priceToman"),
            freeAtToman: field("freeAtToman"),
            etaDays: field("etaDays"),
            active: data.has("active"),
          });
        }}
      >
        <fieldset
          disabled={pending}
          className="grid gap-4 sm:grid-cols-2 md:grid-cols-3"
        >
          {[
            {
              name: "method",
              label: t.code,
              required: true,
              max: 80,
              readOnly: Boolean(initial),
              dir: "ltr",
            },
            { name: "label", label: t.label, required: true, max: 120 },
            {
              name: "province",
              label: t.province,
              max: 80,
              readOnly: Boolean(initial),
            },
            {
              name: "city",
              label: t.city,
              max: 80,
              readOnly: Boolean(initial),
            },
            {
              name: "priceToman",
              label: t.shippingPrice,
              required: true,
              numeric: true,
              max: 16,
            },
            {
              name: "freeAtToman",
              label: t.freeThreshold,
              numeric: true,
              max: 16,
            },
            {
              name: "etaDays",
              label: t.deliveryDays,
              required: true,
              numeric: true,
              max: 3,
            },
          ].map(({ name, label, required, max, readOnly, dir, numeric }) => (
            <label key={name} className="grid gap-2 text-sm">
              {label}
              <Input
                name={name}
                required={required}
                maxLength={max}
                readOnly={readOnly}
                dir={dir}
                inputMode={numeric ? "numeric" : undefined}
                defaultValue={
                  initial?.[
                    name as Exclude<keyof DeliveryRateFormView, "active">
                  ]
                }
                className="min-h-11"
              />
            </label>
          ))}
          <label className="flex min-h-11 items-center gap-2 self-end text-sm">
            <input
              type="checkbox"
              name="active"
              defaultChecked={initial?.active ?? true}
            />{" "}
            {t.active}
          </label>
          {error && (
            <p
              role="alert"
              className="text-sm text-destructive sm:col-span-2 md:col-span-3"
            >
              {error}
            </p>
          )}
          <Button type="submit" className="min-h-11 justify-self-start">
            {t.save}
          </Button>
        </fieldset>
      </form>
      <CollectionTable
        label={t.adminTitle}
        columns={[
          { key: "title", label: t.label, searchable: true, sortable: true },
          {
            key: "destination",
            label: "مقصد",
            searchable: true,
            sortable: true,
          },
          { key: "price", label: t.shippingPrice, sortable: true },
          {
            key: "status",
            label: "وضعیت",
            sortable: true,
            options: [t.active, t.inactive].map((value) => ({
              value,
              label: value,
            })),
          },
          { key: "edit", label: t.edit },
        ]}
        rows={rows.map((rate) => ({
          id: rate.id,
          values: {
            title: rate.title,
            destination: rate.destination,
            price: rate.rawPrice,
            status: rate.active ? t.active : t.inactive,
          },
          cells: {
            price: rate.price,
            edit: (
              <Button
                type="button"
                variant="outline"
                onClick={() => onEdit(rate.id)}
              >
                {t.edit}
              </Button>
            ),
          },
        }))}
      />
    </main>
  );
}
