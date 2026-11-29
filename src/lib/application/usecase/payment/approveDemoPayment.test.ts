import { expect, it, vi } from "vitest";
import { approveDemoPaymentUseCase } from "./approveDemoPayment";

it("permits demo approval only for the guest that owns the order", async () => {
  const find = vi.fn().mockResolvedValue({ orderId: "order-1" });
  const findOrder = vi.fn().mockResolvedValue({ cartId: "cart-owner" });
  const approve = vi.fn();
  const confirm = vi.fn().mockResolvedValue("applied");
  const complete = approveDemoPaymentUseCase(
    { find },
    { findOrder },
    { provider: "fake", approve },
    confirm,
  );

  await expect(
    complete("authority", { cartId: "another-cart" }),
  ).rejects.toMatchObject({
    reasonCode: "order_not_found",
  });
  expect(approve).not.toHaveBeenCalled();
  expect(confirm).not.toHaveBeenCalled();

  await expect(complete("authority", { cartId: "cart-owner" })).resolves.toBe(
    "applied",
  );
  expect(find).toHaveBeenCalledWith("fake", "authority");
  expect(approve).toHaveBeenCalledExactlyOnceWith("authority");
  expect(confirm).toHaveBeenCalledExactlyOnceWith("fake", "authority");
});
