export interface PaymentActionUIProps {
  onPay(): void;
  pending: boolean;
  failed: boolean;
  translations: Record<"pay" | "pending" | "error", string>;
}

export default function PaymentActionUI({
  onPay,
  pending,
  failed,
  translations,
}: PaymentActionUIProps) {
  return (
    <div className="space-y-2 border-t pt-3">
      <button
        type="button"
        onClick={onPay}
        disabled={pending}
        className="min-h-11 rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
      >
        {pending ? translations.pending : translations.pay}
      </button>
      {failed && (
        <p role="alert" className="text-red-800">
          {translations.error}
        </p>
      )}
    </div>
  );
}
