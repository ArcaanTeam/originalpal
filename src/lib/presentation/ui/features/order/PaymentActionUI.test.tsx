// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import PaymentActionUI from "./PaymentActionUI";

it("offers a demo payment and prevents a second submission while pending", () => {
  const onPay = vi.fn();
  const props = {
    onPay,
    translations: {
      pay: "Demo payment",
      pending: "Confirming",
      error: "Retry payment",
    },
  };
  const { rerender } = render(
    <PaymentActionUI {...props} pending={false} failed={false} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Demo payment" }));
  expect(onPay).toHaveBeenCalledTimes(1);
  rerender(<PaymentActionUI {...props} pending failed />);
  fireEvent.click(screen.getByRole("button", { name: "Confirming" }));
  expect(onPay).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("alert").textContent).toBe("Retry payment");
});
