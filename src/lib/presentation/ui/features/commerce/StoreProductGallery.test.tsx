import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreProductGallery from "./StoreProductGallery";

it("keeps a single image simple and switches between labeled gallery photos", () => {
  const primary = { url: "/preview/front.webp", alt: "نمای روبه‌رو" };
  const detail = { url: "/preview/detail.webp", alt: "نمای دکمه‌ها" };
  const { rerender } = render(<StoreProductGallery images={[primary]} />);
  expect(screen.getByRole("img", { name: primary.alt })).toBeVisible();
  expect(screen.queryByRole("button")).toBeNull();

  rerender(<StoreProductGallery images={[primary, detail]} />);
  const button = screen.getByRole("button", { name: detail.alt });
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("img", { name: detail.alt })).toHaveAttribute(
    "src",
    detail.url,
  );
});
