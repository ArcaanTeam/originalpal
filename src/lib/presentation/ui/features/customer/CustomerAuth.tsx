"use client";

import { useRouter } from "next/navigation";
import useCustomerAuth from "@/lib/presentation/data/feature/customer/useCustomerAuth";
import CustomerSignInUI, {
  type CustomerSignInUIProps,
} from "./CustomerSignInUI";

export default function CustomerAuth({
  mobile,
  labels,
}: {
  mobile?: string;
  labels: CustomerSignInUIProps["labels"] & { logout: string };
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
      pending={auth.pending}
      failed={auth.failed}
      onSubmit={auth.submit}
      onResend={auth.resend}
    />
  );
}
