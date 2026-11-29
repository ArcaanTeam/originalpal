import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import RequestReturnUI from "./RequestReturnUI";

it("submits the selected line and its return details", () => {
  const labels = getDictionary().returns;
  const submit = vi.fn();
  render(
    <RequestReturnUI
      productName="هدفون"
      available={2}
      busy={false}
      error={undefined}
      onSubmitRequest={submit}
      translations={labels}
    />,
  );
  fireEvent.change(screen.getByLabelText(labels.reason), {
    target: { value: "خرابی" },
  });
  fireEvent.change(screen.getByLabelText(labels.quantity), {
    target: { value: "2" },
  });
  fireEvent.click(screen.getByRole("button", { name: labels.submit }));
  expect(submit).toHaveBeenCalledExactlyOnceWith({
    quantity: 2,
    reason: "خرابی",
    description: "",
  });
  expect(screen.getByLabelText(labels.quantity)).toHaveAttribute("max", "2");
});
