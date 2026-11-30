"use client";

import { useActionState, useState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";

export type SaveStaffTicket = (
  previous: string,
  form: FormData,
) => Promise<string>;

export default function AdminTicketForm({
  id,
  status,
  priority,
  save,
  translations: t,
}: {
  id: string;
  status: string;
  priority: string;
  save: SaveStaffTicket;
  translations: Record<
    | "statusLabel"
    | "priorityLabel"
    | "assignSelf"
    | "reply"
    | "save"
    | "updated"
    | "invalid"
    | "missing",
    string
  > & {
    status: Record<string, string>;
    priority: Record<string, string>;
  };
}) {
  const [reply, setReply] = useState("");
  const [result, action, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const result = await save(previous, form);
      if (result === "saved") setReply("");
      return result;
    },
    "",
  );
  return (
    <form action={action} className="rounded-xl border bg-card p-4">
      <input type="hidden" name="id" value={id} />
      <fieldset disabled={pending} className="grid gap-3">
        <label className="grid gap-1 text-sm">
          {t.statusLabel}
          <select
            name="status"
            defaultValue={status}
            className="min-h-11 rounded-lg border bg-field px-2"
          >
            {Object.entries(t.status).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          {t.priorityLabel}
          <select
            name="priority"
            defaultValue={priority}
            className="min-h-11 rounded-lg border bg-field px-2"
          >
            {Object.entries(t.priority).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input name="assignSelf" type="checkbox" /> {t.assignSelf}
        </label>
        <label className="grid gap-1 text-sm">
          {t.reply}
          <textarea
            name="reply"
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            rows={4}
            maxLength={3000}
            className="rounded-lg border bg-field p-2"
          />
        </label>
        {result === "saved" && (
          <p role="status" className="text-sm">
            {t.updated}
          </p>
        )}
        {(result === "invalid" || result === "missing") && (
          <p role="alert" className="text-sm text-destructive">
            {t[result]}
          </p>
        )}
        <Button type="submit" className="min-h-11 justify-self-start">
          {t.save}
        </Button>
      </fieldset>
    </form>
  );
}
