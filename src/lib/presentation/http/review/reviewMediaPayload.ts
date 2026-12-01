import { invalid } from "@/lib/application/errors";
import {
  returnEvidenceLimit,
  validateReturnEvidence,
} from "@/lib/domain/order/returnEvidence";
import {
  reviewMediaCount,
  reviewMediaMaxBytes,
  type ReviewMedia,
} from "@/lib/domain/review/reviewMedia";

function invalidMedia() {
  return invalid("review_media_invalid", "invalid review media");
}

function boundedReviewBody(request: Request, maxBytes: number) {
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes)
    throw invalidMedia();

  let size = 0;
  const bounded = request.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        size += chunk.byteLength;
        if (size > maxBytes) throw invalidMedia();
        controller.enqueue(chunk);
      },
    }),
  );

  return new Response(bounded, {
    headers: { "Content-Type": request.headers.get("content-type") ?? "" },
  });
}

export async function readReviewFields(request: Request) {
  try {
    return (await boundedReviewBody(request, 32_768).json()) as unknown;
  } catch {
    return null;
  }
}

export async function readReviewMediaPayload(request: Request) {
  const form = await boundedReviewBody(request, reviewMediaMaxBytes + 65_536)
    .formData()
    .catch(() => {
      throw invalidMedia();
    });

  const files = form.getAll("media");
  const metadata = form.get("review");
  if (
    typeof metadata !== "string" ||
    metadata.length > 7000 ||
    !files.length ||
    files.length > reviewMediaCount
  )
    throw invalidMedia();

  const media: ReviewMedia[] = [];
  let total = 0;
  for (const file of files) {
    if (typeof file === "string") throw invalidMedia();
    const limit = returnEvidenceLimit(file.type);
    total += file.size;
    if (limit === null || file.size > limit || total > reviewMediaMaxBytes)
      throw invalidMedia();
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!validateReturnEvidence(file.type, bytes)) throw invalidMedia();
    media.push({ mediaType: file.type, bytes });
  }

  try {
    return { fields: JSON.parse(metadata) as unknown, media };
  } catch {
    throw invalidMedia();
  }
}
