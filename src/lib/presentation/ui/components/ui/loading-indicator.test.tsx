import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LoadingIndicator } from "./loading-indicator";

it("exposes a named status with a centered decorative spinner", () => {
  render(<LoadingIndicator label="در حال بارگذاری برندها" />);
  const status = screen.getByRole("status", { name: "در حال بارگذاری برندها" });
  expect(status).toHaveClass("place-items-center");
  expect(status).toHaveTextContent("");
  expect(status.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});
