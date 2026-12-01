import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { getReviewMedia } from "./reviewMediaHandler";

const id = "764e1eb0-ad49-4a87-8f92-600000000006";
const request = new NextRequest(
  "https://store.example/api/store/reviews/media/" + id,
);
const file = {
  bytes: new Uint8Array([255, 216, 255]),
  mediaType: "image/jpeg",
};

it("serves published review images without resolving a session", async () => {
  const authorize = vi.fn();
  const response = await getReviewMedia(request, id, {
    authorize,
    read: async () => file,
  });
  expect(authorize).not.toHaveBeenCalled();
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/jpeg");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(new Uint8Array(await response.arrayBuffer())).toEqual(file.bytes);
});

it("only retries a private lookup with explicit owner or moderator access", async () => {
  const read = vi.fn(
    async (_id: string, access?: { customerId: string } | { staff: true }) =>
      access ? file : null,
  );
  const missing = await getReviewMedia(request, id, {
    read,
    authorize: async () => null,
  });
  expect(missing.status).toBe(404);
  expect(read).toHaveBeenCalledTimes(1);

  const owner = await getReviewMedia(request, id, {
    read,
    authorize: async () => ({ customerId: "owner" }),
  });
  expect(owner.status).toBe(200);
  expect(read).toHaveBeenLastCalledWith(id, { customerId: "owner" });
});

it("serves byte ranges for published MP4 playback", async () => {
  const request = new NextRequest("https://store.example/media", {
    headers: { range: "bytes=1-2" },
  });
  const response = await getReviewMedia(request, id, {
    authorize: async () => null,
    read: async () => ({ ...file, mediaType: "video/mp4" }),
  });
  expect(response.status).toBe(206);
  expect(response.headers.get("content-range")).toBe("bytes 1-2/3");
  expect(new Uint8Array(await response.arrayBuffer())).toEqual(
    file.bytes.subarray(1),
  );
});
