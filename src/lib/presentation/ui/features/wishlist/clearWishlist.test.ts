import { beforeEach, expect, it, vi } from "vitest";
import { clearWishlist } from "./changeWishlist";

const { customer, removeAll, revalidate } = vi.hoisted(() => ({
  customer: vi.fn(),
  removeAll: vi.fn(),
  revalidate: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: revalidate }));
vi.mock("@/lib/presentation/http/customer/customerFromCookies", () => ({
  customerFromCookies: customer,
}));
vi.mock("@/lib/infrastructure/persistence/customer/drizzleWishlist", () => ({
  addWishlistItem: vi.fn(),
  removeWishlistItem: vi.fn(),
  removeAllWishlistItems: removeAll,
}));

beforeEach(() => vi.clearAllMocks());

it("requires confirmation and takes the customer ID from the session", async () => {
  customer.mockResolvedValue({ id: "owner" });
  const form = new FormData();
  form.set("customerId", "some-other-account");
  await expect(clearWishlist({}, form)).resolves.toHaveProperty("error");
  expect(removeAll).not.toHaveBeenCalled();
  form.set("confirmed", "yes");
  await expect(clearWishlist({}, form)).resolves.toEqual({ saved: true });
  expect(removeAll).toHaveBeenCalledExactlyOnceWith("owner");
  expect(revalidate).toHaveBeenCalledWith("/store/account/wishlist");
});

it("denies guests before removing anything", async () => {
  customer.mockResolvedValue(null);
  const form = new FormData();
  form.set("confirmed", "yes");
  await expect(clearWishlist({}, form)).resolves.toHaveProperty("error");
  expect(removeAll).not.toHaveBeenCalled();
});
