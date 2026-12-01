import { useEffect, useRef } from "react";

export interface CustomerSignInUIProps {
  labels: Record<
    "mobile" | "code" | "send" | "verify" | "resend" | "editMobile" | "error",
    string
  >;
  verifying: boolean;
  challengeId?: string;
  pending: boolean;
  failed: boolean;
  resendHint?: string;
  onSubmit(data: FormData): void;
  onResend(): void;
  onEditMobile(): void;
}

export default function CustomerSignInUI({
  labels,
  verifying,
  challengeId,
  pending,
  failed,
  resendHint,
  onSubmit,
  onResend,
  onEditMobile,
}: CustomerSignInUIProps) {
  const mobileInput = useRef<HTMLInputElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (verifying) codeInput.current?.focus();
  }, [verifying, challengeId]);
  const field =
    "min-h-12 w-full rounded-lg border border-[#dce9e1] bg-white px-3 py-2";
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
          ref={mobileInput}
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
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            onEditMobile();
            mobileInput.current?.focus();
          }}
          className="min-h-11 text-sm font-semibold text-[#087e68] hover:underline disabled:opacity-60"
        >
          {labels.editMobile}
        </button>
      )}
      {verifying && (
        <label className="block space-y-1">
          <span>{labels.code}</span>
          <input
            key={challengeId}
            ref={codeInput}
            aria-describedby="customer-code-hint"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            dir="ltr"
            className={
              field + " text-center text-lg tracking-[0.35em] tabular-nums"
            }
          />
        </label>
      )}
      {verifying && (
        <p id="customer-code-hint" className="block text-sm text-[#56625d]">
          کد شش‌رقمی ارسال‌شده به این شماره را وارد کنید.
        </p>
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
