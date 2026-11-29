import { describe, expect, it } from "vitest";
import { FakePaymentGateway } from "./fakePaymentGateway";

describe("FakePaymentGateway", () => {
  it("returns verified facts only after the provider approves the attempt", async () => {
    const gateway = new FakePaymentGateway();
    const first = await gateway.start({
      orderId: "order-1",
      amountToman: "42000",
    });
    const second = await gateway.start({
      orderId: "order-2",
      amountToman: "15000",
    });

    expect(await gateway.verify(first.authority)).toBeNull();
    gateway.approve(first.authority);
    const verified = {
      orderId: "order-1",
      provider: "fake",
      reference: first.authority,
      amountToman: "42000",
    };
    expect(await gateway.verify(first.authority)).toEqual(verified);
    expect(await gateway.verify(first.authority)).toEqual(verified);
    expect(await gateway.verify(second.authority)).toBeNull();
    expect(await gateway.verify("unknown")).toBeNull();
  });
});
