import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreContentPageUI from "./StoreContentPageUI";

vi.mock(
  "@/lib/presentation/ui/components/ui/markdown/markdown-renderer",
  () => ({
    default: ({ content }: { content: string }) => <div>{content}</div>,
  }),
);

it("renders published page content with a storefront breadcrumb", () => {
  render(
    <StoreContentPageUI
      title="راهنمای ارسال"
      body="روش‌های ارسال بر اساس نشانی نمایش داده می‌شوند."
      back="بازگشت به فروشگاه"
    />,
  );
  expect(screen.getByRole("heading", { name: "راهنمای ارسال" })).toBeVisible();
  expect(
    screen.getByRole("link", { name: "بازگشت به فروشگاه" }),
  ).toHaveAttribute("href", "/store");
  expect(
    screen.getByText("روش‌های ارسال بر اساس نشانی نمایش داده می‌شوند."),
  ).toBeVisible();
});
