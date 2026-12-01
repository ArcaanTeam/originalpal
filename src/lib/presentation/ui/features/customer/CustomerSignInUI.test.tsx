// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import CustomerSignInUI from "./CustomerSignInUI";

it("uses the appropriate autocomplete fields and exposes resend during verification", () => {
  const onSubmit = vi.fn();
  const onResend = vi.fn();
  const labels = {
    mobile: "Mobile",
    code: "Code",
    send: "Send",
    verify: "Verify",
    resend: "Resend",
    editMobile: "Edit number",
    error: "Error",
  };
  const props = {
    labels,
    pending: false,
    failed: false,
    onSubmit,
    onResend,
    onEditMobile: vi.fn(),
  };
  const { rerender } = render(
    <CustomerSignInUI {...props} verifying={false} />,
  );
  expect(screen.getByLabelText("Mobile").getAttribute("autocomplete")).toBe(
    "tel",
  );
  rerender(<CustomerSignInUI {...props} verifying />);
  expect(screen.getByLabelText("Code").getAttribute("autocomplete")).toBe(
    "one-time-code",
  );
  fireEvent.click(screen.getByRole("button", { name: "Resend" }));
  expect(onResend).toHaveBeenCalledTimes(1);
});

it("disables resend during the wait while keeping verification available", () => {
  const onResend = vi.fn();
  render(
    <CustomerSignInUI
      labels={{
        mobile: "Mobile",
        code: "Code",
        send: "Send",
        verify: "Verify",
        resend: "Resend",
        editMobile: "Edit number",
        error: "Error",
      }}
      verifying
      pending={false}
      failed={false}
      resendHint="Resend available in 30 seconds"
      onSubmit={vi.fn()}
      onResend={onResend}
      onEditMobile={vi.fn()}
    />,
  );
  const button = screen.getByRole("button", {
    name: "Resend available in 30 seconds",
  });
  expect(button).toBeDisabled();
  fireEvent.click(button);
  expect(onResend).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Verify" })).toBeEnabled();
});
