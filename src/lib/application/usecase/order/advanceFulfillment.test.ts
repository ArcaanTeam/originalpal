import { expect, it, vi } from "vitest";
import { advanceFulfillmentUseCase } from "./advanceFulfillment";

it("only dispatches prepared orders and stores the tracking code with the actor", async () => {
  const lockStatus = vi
    .fn()
    .mockResolvedValueOnce("paid")
    .mockResolvedValueOnce("processing");
  const save = vi.fn();
  const apply = advanceFulfillmentUseCase(
    (op) => op({ lockStatus, save }),
    () => new Date(0),
  );
  const command = {
    orderId: "order",
    actorId: "actor",
    status: "shipped" as const,
    carrier: " Post ",
    trackingCode: " 123 ",
  };
  await expect(apply(command)).rejects.toMatchObject({
    reasonCode: "order_fulfillment_conflict",
  });
  expect(save).not.toHaveBeenCalled();
  await apply(command);
  expect(save).toHaveBeenCalledWith({
    ...command,
    carrier: "Post",
    trackingCode: "123",
    createdAt: new Date(0),
  });
});
