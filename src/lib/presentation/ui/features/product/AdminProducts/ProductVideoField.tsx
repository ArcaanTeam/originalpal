"use client";

import { useState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";

export default function ProductVideoField({
  id,
  initial,
}: {
  id: string;
  initial: string | null;
}) {
  const [fileName, setFileName] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const endpoint = `/api/admin/products/${encodeURIComponent(id)}/video`;

  async function change(file?: File) {
    setBusy(true);
    setMessage("");
    try {
      const body = file ? new FormData() : undefined;
      if (file) body?.set("video", file);
      const response = await fetch(endpoint, {
        method: file ? "POST" : "DELETE",
        body,
      });
      if (!response.ok) throw new Error("Video change failed");
      setFileName(
        file
          ? ((await response.json()) as { fileName: string }).fileName
          : null,
      );
      setMessage(file ? "ویدیوی محصول ذخیره شد." : "ویدیو حذف شد.");
    } catch {
      setMessage(
        "تغییر ویدیو انجام نشد. یک فایل MP4 با حجم حداکثر ۸ مگابایت انتخاب کنید.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-2 rounded-xl border bg-card p-4">
      <h3 className="font-semibold">ویدیوی محصول</h3>
      {fileName && (
        <p className="text-sm break-all">
          <bdi>{fileName}</bdi>
        </p>
      )}
      <label className="grid gap-1 text-sm">
        بارگذاری ویدیوی MP4
        <Input
          type="file"
          accept="video/mp4,.mp4"
          disabled={busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void change(file);
          }}
        />
      </label>
      {fileName && (
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => {
            if (window.confirm("ویدیوی محصول حذف شود؟")) void change();
          }}
        >
          حذف ویدیو
        </Button>
      )}
      {(busy || message) && (
        <p role="status">{busy ? "در حال ذخیره…" : message}</p>
      )}
    </section>
  );
}
