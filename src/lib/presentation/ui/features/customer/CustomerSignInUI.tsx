export interface CustomerSignInUIProps {
  labels: Record<
    "mobile" | "code" | "send" | "verify" | "resend" | "error",
    string
  >;
  verifying: boolean;
  pending: boolean;
  failed: boolean;
  resendHint?: string;
  onSubmit(data: FormData): void;
  onResend(): void;
}

export default function CustomerSignInUI({
  labels,
  verifying,
  pending,
  failed,
  resendHint,
  onSubmit,
  onResend,
}: CustomerSignInUIProps) {
  const field = "w-full rounded-lg border bg-field px-3 py-2";
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget));
      }}
    >
      <label className="block space-y-1">
        <span>{labels.mobile}</span>
        <input
          name="mobile"
          type="tel"
          autoComplete="tel"
          required
          maxLength={32}
          readOnly={verifying || pending}
          dir="ltr"
          className={field}
        />
      </label>
      {verifying && (
        <label className="block space-y-1">
          <span>{labels.code}</span>
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            dir="ltr"
            className={field}
          />
        </label>
      )}
      {failed && (
        <p role="alert" className="text-red-800">
          {labels.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-full rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
      >
        {verifying ? labels.verify : labels.send}
      </button>
      {verifying && (
        <button
          type="button"
          disabled={pending || Boolean(resendHint)}
          onClick={onResend}
          className="min-h-11 font-semibold text-[#087e68] disabled:opacity-60"
        >
          {resendHint ?? labels.resend}
        </button>
      )}
    </form>
  );
}
