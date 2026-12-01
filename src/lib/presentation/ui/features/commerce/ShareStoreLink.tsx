"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

export default function ShareStoreLink({
  href,
  actionLabel,
  copiedLabel,
  copyLabel,
}: {
  href: string;
  actionLabel: string;
  copiedLabel: string;
  copyLabel: string;
}) {
  const [message, setMessage] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState("");

  return (
    <div className="mt-3 space-y-2">
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#dce9e1] px-3 text-sm font-semibold text-[#087e68]"
        onClick={async () => {
          const url = new URL(href, window.location.origin).href;
          try {
            await navigator.clipboard.writeText(url);
            setMessage(copiedLabel);
            setFallbackUrl("");
          } catch {
            setMessage("");
            setFallbackUrl(url);
          }
        }}
      >
        <Share2 size={17} aria-hidden="true" />
        {actionLabel}
      </button>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
      {fallbackUrl && (
        <label className="grid gap-1 text-sm">
          {copyLabel}
          <input
            readOnly
            dir="ltr"
            value={fallbackUrl}
            onFocus={(event) => event.currentTarget.select()}
            className="min-h-11 min-w-0 rounded-lg border px-3"
          />
        </label>
      )}
    </div>
  );
}
