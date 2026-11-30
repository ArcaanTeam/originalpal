"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { returnEvidenceLimit } from "@/lib/domain/order/returnEvidence";

export default function EvidenceUploadForm({
  endpoint,
  accept,
  labels,
}: {
  endpoint: string;
  accept: string;
  labels: Record<
    | "evidenceUpload"
    | "evidenceLimits"
    | "evidenceUploading"
    | "evidenceError"
    | "evidenceSaved",
    string
  >;
}) {
  const router = useRouter();
  const upload = useMutation({
    mutationFn: async (file: File) => {
      const limit = returnEvidenceLimit(file.type);
      if (
        !limit ||
        !accept.split(",").includes(file.type) ||
        file.size < 1 ||
        file.size > limit
      )
        throw new Error("Unsupported media");
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!response.ok) throw new Error("Media upload failed");
    },
    onSuccess: () => router.refresh(),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const file = new FormData(form).get("evidence");
        if (file instanceof File)
          upload.mutate(file, { onSuccess: () => form.reset() });
      }}
    >
      <fieldset disabled={upload.isPending} className="space-y-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">{labels.evidenceUpload}</span>
          <span>{labels.evidenceLimits}</span>
          <input
            type="file"
            name="evidence"
            accept={accept}
            required
            className="max-w-full"
          />
        </label>
        <button
          type="submit"
          className="min-h-11 rounded-lg border px-3 font-semibold text-[#087e68] disabled:opacity-60"
        >
          {upload.isPending ? labels.evidenceUploading : labels.evidenceUpload}
        </button>
        {upload.isError && (
          <p role="alert" className="text-sm text-red-800">
            {labels.evidenceError}
          </p>
        )}
        {upload.isSuccess && (
          <p role="status" className="text-sm">
            {labels.evidenceSaved}
          </p>
        )}
      </fieldset>
    </form>
  );
}
