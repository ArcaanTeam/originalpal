"use client";

import { useActionState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";

type Action = (previous: string, form: FormData) => Promise<string>;

export default function AdminOrderActions({
  mobile,
  canArchive,
  archive,
  send,
}: {
  mobile: string;
  canArchive: boolean;
  archive: Action;
  send: Action;
}) {
  const [smsStatus, sendAction, sending] = useActionState(send, "");
  const [archiveStatus, archiveAction, archiving] = useActionState(archive, "");
  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <form action={sendAction} className="space-y-2">
        <h2 className="font-semibold">ارسال پیامک به مشتری</h2>
        <p>
          شمارهٔ گیرنده <bdi>{mobile}</bdi>
        </p>
        <label className="grid gap-1">
          متن پیامک
          <textarea
            name="message"
            rows={3}
            maxLength={500}
            required
            className="rounded-lg border bg-field p-2"
          />
        </label>
        <Button type="submit" disabled={sending}>
          ارسال پیامک
        </Button>
        {smsStatus && <p role="status">{smsStatus}</p>}
      </form>
      {canArchive && (
        <form
          action={archiveAction}
          onSubmit={(event) => {
            if (!window.confirm("سفارش از فهرست مدیریت حذف شود؟"))
              event.preventDefault();
          }}
        >
          <Button type="submit" variant="outline" disabled={archiving}>
            حذف سفارش از فهرست مدیریت
          </Button>
          {archiveStatus && <p role="status">{archiveStatus}</p>}
        </form>
      )}
    </section>
  );
}
