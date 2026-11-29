import { expect, it, vi } from "vitest";
import type { WalletRefundRepository } from "@/lib/application/port/returns";
import { refundToWallet } from "./refundToWallet";

const receipt = {
  customerId: "customer",
  status: "received" as const,
  quantity: 1,
  priceToman: 250,
  precedingItemsToman: "100",
  itemsTotalToman: "600",
  itemsDiscountToman: "99",
  payableToman: "551",
  paidToman: "551",
};
const command = { returnId: "return", actorId: "staff" };

function setup(fields: Partial<typeof receipt> = {}) {
  const repository = {
    findRefundBasis: vi.fn().mockResolvedValue({ ...receipt, ...fields }),
    creditRefund: vi.fn().mockResolvedValue(true),
  } satisfies WalletRefundRepository;
  const refund = refundToWallet((operation) => operation(repository));
  return { refund, repository };
}

it("credits the actual merchandise value after allocating the order discount", async () => {
  const { refund, repository } = setup();
  await refund(command);
  expect(repository.creditRefund).toHaveBeenCalledExactlyOnceWith({
    ...command,
    customerId: "customer",
    amountToman: "209",
  });
});

it("does not credit an unverified payment", async () => {
  const { refund, repository } = setup({ paidToman: "550" });
  await expect(refund(command)).rejects.toMatchObject({
    reasonCode: "return_refund_unavailable",
  });
  expect(repository.creditRefund).not.toHaveBeenCalled();
});

it("rejects a competing refund after another transaction claims the return", async () => {
  const { refund, repository } = setup();
  repository.creditRefund.mockResolvedValue(false);
  await expect(refund(command)).rejects.toMatchObject({
    reasonCode: "return_state_conflict",
  });
});
