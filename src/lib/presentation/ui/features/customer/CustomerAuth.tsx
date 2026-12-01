"use client";

import { useRouter } from "next/navigation";
import useCustomerAuth from "@/lib/presentation/data/feature/customer/useCustomerAuth";
import { formatMessage } from "@/lib/presentation/i18n/dictionary";
import CustomerSignInUI, {
  type CustomerSignInUIProps,
} from "./CustomerSignInUI";

const secondsFormat = new Intl.NumberFormat("fa-IR");

export default function CustomerAuth({
  mobile,
  labels,
}: {
  mobile?: string;
  labels: CustomerSignInUIProps["labels"] & {
    logout: string;
    resendWait: string;
  };
}) {
  const router = useRouter();
  const auth = useCustomerAuth(() => router.refresh());
  if (mobile) {
    return (
      <div className="space-y-3">
        <p>
          <bdi dir="ltr">{mobile}</bdi>
        </p>
        {auth.failed && <p role="alert">{labels.error}</p>}
        <button
          type="button"
          onClick={auth.logout}
          disabled={auth.pending}
          className="min-h-11 font-semibold text-[#087e68]"
        >
          {labels.logout}
        </button>
      </div>
    );
  }
  return (
    <CustomerSignInUI
      labels={labels}
      verifying={auth.verifying}
      challengeId={auth.challengeId}
      pending={auth.pending}
      failed={auth.failed}
      onSubmit={auth.submit}
      onResend={auth.resend}
      onEditMobile={auth.editMobile}
      resendHint={
        auth.resendSeconds > 0
          ? formatMessage(labels.resendWait, {
              seconds: secondsFormat.format(auth.resendSeconds),
            })
          : undefined
      }
    />
  );
}
