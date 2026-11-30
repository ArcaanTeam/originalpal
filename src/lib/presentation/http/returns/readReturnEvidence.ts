import { invalid } from "@/lib/application/errors";
import {
  returnEvidenceLimit,
  validateReturnEvidence,
} from "@/lib/domain/order/returnEvidence";

export async function readReturnEvidence(
  request: Request,
  reason = "return_evidence",
) {
  const mediaType =
    request.headers
      .get("content-type")
      ?.split(";", 1)[0]
      .trim()
      .toLowerCase() ?? "";
  const limit = returnEvidenceLimit(mediaType);
  if (limit === null || !request.body) {
    throw invalid(reason + "_invalid", "expected supported media");
  }
  if (Number(request.headers.get("content-length")) > limit) {
    throw invalid(
      reason + "_too_large",
      "return evidence exceeds its size limit",
    );
  }

  const reader = request.body.getReader();
  let buffer = new Uint8Array(Math.min(limit, 64 * 1024));
  let length = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      const nextLength = length + chunk.value.length;
      if (nextLength > limit) {
        void reader.cancel().catch(() => {});
        throw invalid(
          reason + "_too_large",
          "return evidence exceeds its size limit",
        );
      }
      if (nextLength > buffer.length) {
        const expanded = new Uint8Array(
          Math.min(limit, Math.max(nextLength, buffer.length * 2)),
        );
        expanded.set(buffer.subarray(0, length));
        buffer = expanded;
      }
      buffer.set(chunk.value, length);
      length = nextLength;
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = buffer.subarray(0, length);
  if (!validateReturnEvidence(mediaType, bytes)) {
    throw invalid(
      reason + "_invalid",
      "media contents do not match the declared type",
    );
  }
  return { mediaType, bytes };
}
