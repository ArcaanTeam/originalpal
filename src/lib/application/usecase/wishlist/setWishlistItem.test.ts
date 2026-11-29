import { expect, it, vi } from "vitest";
import { setWishlistItemUseCase } from "./setWishlistItem";

it("routes explicit add and remove actions and reports unavailable products", async () => {
  const add = vi.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
  const remove = vi.fn();
  const set = setWishlistItemUseCase({ add, remove });
  await set("customer", "product", true);
  expect(add).toHaveBeenCalledWith("customer", "product");
  await expect(set("customer", "missing", true)).rejects.toMatchObject({
    reasonCode: "product_not_found",
  });
  await set("customer", "product", false);
  expect(remove).toHaveBeenCalledExactlyOnceWith("customer", "product");
});
