export interface ReturnFormValues {
  quantity: number;
  reason: string;
  description: string;
}

interface Props {
  productName: string;
  available: number;
  busy: boolean;
  error?: string;
  onSubmitRequest(values: ReturnFormValues): void;
  translations: Record<
    "quantity" | "reason" | "description" | "submit",
    string
  >;
}

const field = "min-h-11 rounded-lg border border-[#deded8] bg-white px-3 py-2";

export default function RequestReturnUI({
  productName,
  available,
  busy,
  error,
  onSubmitRequest,
  translations,
}: Props) {
  return (
    <details className="rounded-xl border border-[#eeece7] bg-white px-4 py-2">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
        {productName}
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const reason = String(data.get("reason") ?? "").trim();
          const quantity = Number(data.get("quantity"));
          if (
            !reason ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > available
          )
            return;
          onSubmitRequest({
            quantity,
            reason,
            description: String(data.get("description") ?? "").trim(),
          });
        }}
      >
        <fieldset disabled={busy} className="grid gap-3 py-2">
          <label className="grid gap-1 text-sm">
            {translations.quantity}
            <input
              name="quantity"
              type="number"
              min={1}
              max={available}
              defaultValue={1}
              required
              className={field}
            />
          </label>
          <label className="grid gap-1 text-sm">
            {translations.reason}
            <input
              name="reason"
              required
              maxLength={120}
              pattern=".*\S.*"
              className={field}
            />
          </label>
          <label className="grid gap-1 text-sm">
            {translations.description}
            <textarea
              name="description"
              rows={3}
              maxLength={3000}
              className={field}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="min-h-11 justify-self-start rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
          >
            {translations.submit}
          </button>
        </fieldset>
      </form>
    </details>
  );
}
