import { expect, it, vi } from "vitest";
import { readReturnEvidence } from "./readReturnEvidence";

it("reads declared media with a matching signature", async () => {
  const bytes = Uint8Array.of(255, 216, 255, 224);
  const request = new Request("http://localhost", {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: bytes,
  });
  await expect(readReturnEvidence(request)).resolves.toEqual({
    mediaType: "image/jpeg",
    bytes,
  });
});

it("limits a streaming body even without a Content-Length header", async () => {
  const cancel = vi.fn();
  const request = new Request("http://localhost", {
    method: "POST",
    headers: { "Content-Type": "image/png" },
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(5_000_001));
      },
      cancel,
    }),
    duplex: "half",
  } as RequestInit);
  await expect(readReturnEvidence(request)).rejects.toMatchObject({
    reasonCode: "return_evidence_too_large",
  });
  expect(cancel).toHaveBeenCalledOnce();
});
