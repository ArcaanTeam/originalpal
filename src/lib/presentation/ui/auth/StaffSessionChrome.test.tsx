import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StaffSessionChrome from "./StaffSessionChrome";

const { path } = vi.hoisted(() => ({ path: { pathname: "/store" } }));
vi.mock("next/navigation", () => ({ usePathname: () => path.pathname }));
vi.mock("./AuthSessionBootstrap", () => ({
  AuthSessionBootstrap: () => <span>staff bootstrap</span>,
}));
vi.mock("./AuthSessionRedirectGuard", () => ({
  AuthSessionRedirectGuard: () => <span>staff redirect guard</span>,
}));
vi.mock("@/lib/presentation/ui/layout/AppHeader/AppHeader", () => ({
  default: () => <span>staff header</span>,
}));

it("keeps staff session behavior and navigation out of storefront routes", () => {
  const { rerender } = render(<StaffSessionChrome />);
  for (const pathname of ["/store", "/store/account/profile", "/store/cart"]) {
    path.pathname = pathname;
    rerender(<StaffSessionChrome />);
    expect(screen.queryByText("staff bootstrap")).toBeNull();
    expect(screen.queryByText("staff redirect guard")).toBeNull();
    expect(screen.queryByText("staff header")).toBeNull();
  }
  path.pathname = "/admin/orders";
  rerender(<StaffSessionChrome />);
  expect(screen.getByText("staff bootstrap")).toBeTruthy();
  expect(screen.getByText("staff redirect guard")).toBeTruthy();
  expect(screen.getByText("staff header")).toBeTruthy();
});
