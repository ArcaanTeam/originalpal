import { expect, it, vi } from "vitest";
import { requestReturnUseCase } from "./requestReturn";

const input = {
  customerId: "customer",
  orderId: "order",
  variantId: "variant",
  quantity: 1,
  reason: "  damaged  ",
  description: " Details ",
};

it("only accepts a delivered line owned by the requester", async () => {
  const find = vi
    .fn()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ status: "shipped", quantity: 1 })
    .mockResolvedValue({
      status: "delivered",
      quantity: 1,
      deliveredAt: new Date(0),
    });
  const save = vi.fn().mockResolvedValue(true);
  const request = requestReturnUseCase(
    (op) => op({ find, save }),
    () => "return-id",
    () => new Date(0),
  );
  await expect(request(input)).rejects.toMatchObject({
    reasonCode: "return_order_not_found",
  });
  await expect(request(input)).rejects.toMatchObject({
    reasonCode: "return_ineligible",
  });
  expect(save).not.toHaveBeenCalled();
  await expect(request(input)).resolves.toBe("return-id");
  expect(save).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      reason: "damaged",
      description: "Details",
      id: "return-id",
    }),
  );
});

it("accepts a return through the seven-day boundary and rejects it afterwards", async () => {
  const deliveredAt = new Date("2026-03-01T10:00:00Z");
  const deadline = new Date("2026-03-08T10:00:00Z");
  const find = vi
    .fn()
    .mockResolvedValue({ status: "delivered", quantity: 1, deliveredAt });
  const save = vi.fn().mockResolvedValue(true);
  const now = vi
    .fn()
    .mockReturnValueOnce(deadline)
    .mockReturnValueOnce(new Date(deadline.getTime() + 1));
  const request = requestReturnUseCase(
    (op) => op({ find, save }),
    () => "return-id",
    now,
  );

  await expect(request(input)).resolves.toBe("return-id");
  await expect(request(input)).rejects.toMatchObject({
    reasonCode: "return_window_closed",
  });
  expect(save).toHaveBeenCalledOnce();
});
