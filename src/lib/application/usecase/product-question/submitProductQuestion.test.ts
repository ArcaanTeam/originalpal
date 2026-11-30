import { expect, it, vi } from "vitest";
import { submitProductQuestionUseCase } from "./submitProductQuestion";

const input = {
  productId: "product",
  customerId: "customer",
  body: "  این مدل به دو دستگاه متصل می‌شود؟  ",
};

it("stores a trimmed question against the signed-in customer", async () => {
  const submit = vi.fn().mockResolvedValue(true);
  await submitProductQuestionUseCase(submit)(input);
  expect(submit).toHaveBeenCalledWith({ ...input, body: input.body.trim() });
});

it("rejects blank and oversized questions before writing", async () => {
  const submit = vi.fn();
  const ask = submitProductQuestionUseCase(submit);
  await expect(ask({ ...input, body: " " })).rejects.toThrow();
  await expect(ask({ ...input, body: "a".repeat(1001) })).rejects.toThrow();
  expect(submit).not.toHaveBeenCalled();
});

it("rejects questions about products that are unavailable to the public", async () => {
  await expect(
    submitProductQuestionUseCase(async () => false)(input),
  ).rejects.toThrow();
});
