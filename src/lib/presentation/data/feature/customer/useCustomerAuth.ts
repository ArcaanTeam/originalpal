import { useEffect, useState } from "react";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { guestCartKey } from "@/lib/presentation/data/feature/cart/useGuestCart";

type Command =
  | { action: "issue"; mobile: string }
  | { action: "verify"; mobile: string; id: string; code: string }
  | { action: "logout" };

export default function useCustomerAuth(refresh: () => void) {
  const queryClient = useQueryClient();
  const [challenge, setChallenge] = useState<{
    id: string;
    mobile: string;
    resendAt: number;
  } | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);
  const resendAt = challenge?.resendAt;
  useEffect(() => {
    if (!resendAt) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setResendSeconds(remaining);
      if (remaining === 0) window.clearInterval(interval);
    }, 250);
    return () => window.clearInterval(interval);
  }, [resendAt]);

  const mutation = useMutation({
    mutationFn: async (command: Command) => {
      const response = await fetch("/api/store/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
      });
      if (!response.ok) throw new Error("Customer authentication failed");
      if (command.action === "issue") {
        const { id, resendAfterSeconds } = z
          .object({
            id: z.uuidv4(),
            resendAfterSeconds: z.number().int().nonnegative().optional(),
          })
          .parse(await response.json());
        const seconds = resendAfterSeconds ?? 0;
        setResendSeconds(seconds);
        setChallenge({
          id,
          mobile: command.mobile,
          resendAt: seconds ? Date.now() + seconds * 1000 : 0,
        });
      } else {
        setChallenge(null);
        setResendSeconds(0);
        await queryClient.resetQueries({ queryKey: guestCartKey });
        refresh();
      }
    },
  });
  return {
    verifying: Boolean(challenge),
    challengeId: challenge?.id,
    resendSeconds,
    pending: mutation.isPending,
    failed: mutation.isError,
    submit(data: FormData) {
      const command: Command = challenge
        ? {
            action: "verify",
            id: challenge.id,
            mobile: challenge.mobile,
            code: String(data.get("code") ?? ""),
          }
        : { action: "issue", mobile: String(data.get("mobile") ?? "") };
      mutation.mutate(command);
    },
    editMobile() {
      if (mutation.isPending) return;
      setChallenge(null);
      setResendSeconds(0);
      mutation.reset();
    },
    resend() {
      if (challenge && Date.now() >= challenge.resendAt && !mutation.isPending)
        mutation.mutate({ action: "issue", mobile: challenge.mobile });
    },
    logout() {
      mutation.mutate({ action: "logout" });
    },
  };
}
