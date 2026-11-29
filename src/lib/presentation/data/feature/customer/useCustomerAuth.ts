import { useState } from "react";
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
  } | null>(null);
  const mutation = useMutation({
    mutationFn: async (command: Command) => {
      const response = await fetch("/api/store/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
      });
      if (!response.ok) throw new Error("Customer authentication failed");
      if (command.action === "issue") {
        const { id } = z
          .object({ id: z.uuidv4() })
          .parse(await response.json());
        setChallenge({ id, mobile: command.mobile });
      } else {
        setChallenge(null);
        await queryClient.resetQueries({ queryKey: guestCartKey });
        refresh();
      }
    },
  });
  return {
    verifying: Boolean(challenge),
    pending: mutation.isPending,
    failed: mutation.isError,
    submit(data: FormData) {
      const command: Command = challenge
        ? {
            action: "verify",
            ...challenge,
            code: String(data.get("code") ?? ""),
          }
        : { action: "issue", mobile: String(data.get("mobile") ?? "") };
      mutation.mutate(command);
    },
    resend() {
      if (challenge)
        mutation.mutate({ action: "issue", mobile: challenge.mobile });
    },
    logout() {
      mutation.mutate({ action: "logout" });
    },
  };
}
