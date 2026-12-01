import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { customerSessionCookie } from "@/lib/presentation/http/customer/customerAuth";
import { submitReviewHandler } from "./submitReviewHandler";

const photo = new Uint8Array([255, 216, 255, 224, 1, 2]);
function request(files: Blob[], site = "same-origin") {
  const body = new FormData();
  body.set(
    "review",
    JSON.stringify({
      productId: "764e1eb0-ad49-4a87-8f92-200000000006",
      rating: 4,
      title: "کابل برای سفر",
      body: "کابل دو متر برای میز مناسب است.",
    }),
  );
  files.forEach((file) => body.append("media", file, "review.jpg"));
  return new NextRequest("https://store.example/api/store/reviews", {
    method: "POST",
    headers: {
      "sec-fetch-site": site,
      cookie: `${customerSessionCookie}=${"a".repeat(43)}`,
    },
    body,
  });
}

it("passes valid multipart media with the review in one submission", async () => {
  const submit = vi.fn();
  const response = await submitReviewHandler(
    request([new Blob([photo], { type: "image/jpeg" })]),
    { submit, readSession: async () => ({ id: "customer" }) },
  );
  expect(response.status).toBe(201);
  expect(submit).toHaveBeenCalledWith(
    expect.objectContaining({
      customerId: "customer",
      media: [{ mediaType: "image/jpeg", bytes: photo }],
    }),
  );
});

it.each([
  {
    files: [new Blob(["invalid"], { type: "image/jpeg" })],
    site: "same-origin",
  },
  {
    files: Array.from(
      { length: 6 },
      () => new Blob([photo], { type: "image/jpeg" }),
    ),
    site: "same-origin",
  },
  { files: [new Blob([photo], { type: "image/jpeg" })], site: "cross-site" },
])("rejects invalid media requests before saving", async ({ files, site }) => {
  const submit = vi.fn();
  const response = await submitReviewHandler(request(files, site), {
    submit,
    readSession: async () => ({ id: "customer" }),
  });
  expect(response.status).toBe(400);
  expect(submit).not.toHaveBeenCalled();
});
