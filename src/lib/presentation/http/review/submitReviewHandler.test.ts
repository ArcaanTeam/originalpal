import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { customerSessionCookie } from "@/lib/presentation/http/customer/customerAuth";
import { submitReviewHandler } from "./submitReviewHandler";

const productId = "764e1eb0-ad49-4a87-8f92-200000000006";
const feedback = {
  productId,
  rating: 4,
  title: "کابل برای سفر",
  body: "کابل دو متر برای میز مناسب است.",
};

function request(fields: Record<string, unknown>) {
  return new NextRequest("https://store.example/api/store/reviews", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: `${customerSessionCookie}=${"a".repeat(43)}`,
    },
    body: JSON.stringify({ ...feedback, ...fields }),
  });
}

it("uses the account name only after explicit consent and ignores supplied author text", async () => {
  const submit = vi.fn().mockResolvedValue(undefined);
  const readSession = vi
    .fn()
    .mockResolvedValue({ id: "customer", displayName: " کاوه نمونه " });

  expect(
    (
      await submitReviewHandler(request({ author: "نام جعلی" }), {
        submit,
        readSession,
      })
    ).status,
  ).toBe(201);
  expect(submit).toHaveBeenLastCalledWith({
    ...feedback,
    customerId: "customer",
  });

  expect(
    (
      await submitReviewHandler(
        request({ showName: true, author: "نام جعلی" }),
        { submit, readSession },
      )
    ).status,
  ).toBe(201);
  expect(submit).toHaveBeenLastCalledWith({
    ...feedback,
    customerId: "customer",
    author: "کاوه نمونه",
  });

  readSession.mockResolvedValue({ id: "customer", displayName: null });
  expect(
    (
      await submitReviewHandler(request({ showName: true }), {
        submit,
        readSession,
      })
    ).status,
  ).toBe(201);
  expect(submit).toHaveBeenLastCalledWith({
    ...feedback,
    customerId: "customer",
  });
});
