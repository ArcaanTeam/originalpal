"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

interface StaffNoteView {
  id: string;
  author: string;
  date: string;
  note: string;
}

export default function AdminReturnNotes({
  returnId,
  notes,
}: {
  returnId: string;
  notes: StaffNoteView[];
}) {
  const router = useRouter();
  const labels = getDictionary().returns;
  const mutation = useMutation({
    mutationFn: (note: string) =>
      requestJson(
        `/api/admin/returns/${returnId}/notes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note }),
        },
        { toastOnError: false },
      ),
    onSuccess: () => router.refresh(),
  });
  return (
    <details className="border-t pt-2">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">
        {labels.staffNotes}
      </summary>
      <ul className="space-y-3">
        {notes.map((note) => (
          <li key={note.id} className="rounded-lg border p-3 text-sm">
            <p className="text-muted-foreground">
              <bdi>{note.author}</bdi> · {note.date}
            </p>
            <p className="mt-1 wrap-break-word whitespace-pre-wrap">
              {note.note}
            </p>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const note = String(new FormData(form).get("note") ?? "").trim();
          if (note) mutation.mutate(note, { onSuccess: () => form.reset() });
        }}
      >
        <fieldset disabled={mutation.isPending} className="space-y-2">
          <label className="grid gap-2 text-sm">
            {labels.newStaffNote}
            <textarea
              name="note"
              required
              maxLength={2000}
              rows={2}
              className="rounded-lg border bg-field p-2"
            />
          </label>
          <Button type="submit" variant="outline" className="min-h-11">
            {labels.saveStaffNote}
          </Button>
          {mutation.isError && (
            <p role="alert" className="text-sm text-destructive">
              {labels.staffError}
            </p>
          )}
          {mutation.isSuccess && (
            <p role="status" className="text-sm">
              {labels.staffNoteSaved}
            </p>
          )}
        </fieldset>
      </form>
    </details>
  );
}
