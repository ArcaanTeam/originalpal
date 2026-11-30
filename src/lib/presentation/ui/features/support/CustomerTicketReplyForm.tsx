"use client";

import { useActionState, useState } from "react";
import type { SubmitTicket } from "./CustomerTicketForm";

export default function CustomerTicketReplyForm({
  ticketId,
  send,
  translations: t,
}: {
  ticketId: string;
  send: SubmitTicket;
  translations: Record<
    | "customerReply"
    | "sendReply"
    | "replySaved"
    | "invalid"
    | "signIn"
    | "missing"
    | "closedReply",
    string
  >;
}) {
  const [message, setMessage] = useState("");
  const [result, action, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const result = await send(previous, form);
      if (result === "saved") setMessage("");
      return result;
    },
    "",
  );

  return (
    <form action={action} className="border-t border-[#eeece7] py-3">
      <input type="hidden" name="ticketId" value={ticketId} />
      <fieldset disabled={pending} className="grid gap-2">
        <label className="grid gap-1 text-sm font-medium">
          {t.customerReply}
          <textarea
            name="message"
            rows={3}
            maxLength={3000}
            value={message}
            required
            onChange={(event) => setMessage(event.target.value)}
            className="rounded-lg border border-[#deded8] bg-white p-2"
          />
        </label>
        {result === "saved" && (
          <p role="status" className="text-sm">
            {t.replySaved}
          </p>
        )}
        {result === "closed" && (
          <p role="alert" className="text-sm text-red-800">
            {t.closedReply}
          </p>
        )}
        {(result === "invalid" ||
          result === "signIn" ||
          result === "missing") && (
          <p role="alert" className="text-sm text-red-800">
            {t[result]}
          </p>
        )}
        <button
          type="submit"
          className="min-h-11 justify-self-start rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
        >
          {t.sendReply}
        </button>
      </fieldset>
    </form>
  );
}
