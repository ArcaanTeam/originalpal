import { expect, it, vi } from "vitest";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import { reviewReturnHandler } from "./reviewReturn";

const id = "efa225a9-c1c8-44ef-adf6-ca1ad0b30ac9";
const staff: VerifiedAccessToken = {
  sub: "staff",
  username: "staff",
  sid: "staff-session",
  role: "Admin",
  expiresAt: new Date(),
};
function request(status: string, site = "same-origin") {
  return new Request(`https://example.test/api/admin/returns/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Sec-Fetch-Site": site },
    body: JSON.stringify({ status }),
  });
}

it("requires staff permission for a return update", async () => {
  const change = vi.fn();
  expect(
    (await reviewReturnHandler(request("approved"), null, id, change)).status,
  ).toBe(401);
  expect(
    (
      await reviewReturnHandler(
        request("approved"),
        { ...staff, role: "Member" },
        id,
        change,
      )
    ).status,
  ).toBe(403);
  expect(change).not.toHaveBeenCalled();
});

it("accepts staff review without allowing direct refunds or cross-site updates", async () => {
  const change = vi.fn().mockResolvedValue(undefined);
  expect(
    (await reviewReturnHandler(request("refunded"), staff, id, change)).ok,
  ).toBe(false);
  expect(
    (
      await reviewReturnHandler(
        request("approved", "cross-site"),
        staff,
        id,
        change,
      )
    ).ok,
  ).toBe(false);
  expect(
    (await reviewReturnHandler(request("approved"), staff, id, change)).status,
  ).toBe(204);
  expect(change).toHaveBeenCalledExactlyOnceWith(id, "approved", staff.sub);
});

it("passes the authenticated actor to a wallet refund", async () => {
  const change = vi.fn().mockResolvedValue(undefined);
  expect(
    (await reviewReturnHandler(request("refund_to_wallet"), staff, id, change))
      .status,
  ).toBe(204);
  expect(change).toHaveBeenCalledExactlyOnceWith(
    id,
    "refund_to_wallet",
    staff.sub,
  );
});
