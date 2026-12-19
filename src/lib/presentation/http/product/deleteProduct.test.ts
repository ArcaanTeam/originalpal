import { expect, it, vi } from "vitest";
import { deleteProductHandler } from "./controller";

it("rejects unauthorized deletion without calling persistence", async () => {
  const remove = vi.fn();
  const response = await deleteProductHandler(
    remove,
    null,
    "12345678-1234-4234-8234-123456789abc",
  );
  expect(response.status).toBe(401);
  expect(remove).not.toHaveBeenCalled();
});
