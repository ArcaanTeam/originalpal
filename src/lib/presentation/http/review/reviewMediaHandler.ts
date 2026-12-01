import type { NextRequest } from "next/server";
import { z } from "zod";
import { notFound } from "@/lib/application/errors";
import type {
  ReviewMedia,
  ReviewMediaAccess,
} from "@/lib/domain/review/reviewMedia";
import { writeError } from "@/lib/presentation/http/errors";

const privateCache = "private, no-store";

export async function getReviewMedia(
  request: NextRequest,
  id: string,
  deps: {
    authorize(request: NextRequest): Promise<ReviewMediaAccess | null>;
    read(id: string, access?: ReviewMediaAccess): Promise<ReviewMedia | null>;
  },
) {
  try {
    const missing = notFound(
      "review_media_not_found",
      "review media not found",
    );
    if (!z.uuid().safeParse(id).success) throw missing;

    let file = await deps.read(id);
    if (!file) {
      const access = await deps.authorize(request);
      if (access) file = await deps.read(id, access);
    }
    if (!file) throw missing;

    const headers = new Headers({
      "Content-Type": file.mediaType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": privateCache,
      "Content-Length": String(file.bytes.byteLength),
    });
    let bytes = file.bytes;
    let status = 200;
    if (file.mediaType === "video/mp4") {
      headers.set("Accept-Ranges", "bytes");
      const range = request.headers.get("range");
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        const length = bytes.byteLength;
        const start = match?.[1]
          ? Number(match[1])
          : Math.max(0, length - Number(match?.[2]));
        const end =
          match?.[1] && match[2]
            ? Math.min(Number(match[2]), length - 1)
            : length - 1;
        if (
          !match ||
          (!match[1] && !match[2]) ||
          !Number.isSafeInteger(start) ||
          start < 0 ||
          start > end
        ) {
          headers.delete("Content-Length");
          headers.set("Content-Range", `bytes */${length}`);
          return new Response(null, { status: 416, headers });
        }
        bytes = bytes.subarray(start, end + 1);
        headers.set("Content-Range", `bytes ${start}-${end}/${length}`);
        headers.set("Content-Length", String(bytes.byteLength));
        status = 206;
      }
    }
    return new Response(Uint8Array.from(bytes), { status, headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", privateCache);
    return response;
  }
}
