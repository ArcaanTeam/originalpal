import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { customerAuthHandler } from "./customerAuth";

const id = "00000000-0000-4000-8000-000000000001";
const token = "a".repeat(43);
const expiresAt = new Date("2027-01-01");
function request(body: object, headers: Record<string, string> = {}) {
  return new NextRequest("https://shop.example/api/store/customer/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

it("keeps the raw token in a storefront-only HttpOnly cookie", async () => {
  const deps = {
    issue: vi.fn(),
    signIn: vi.fn().mockResolvedValue({ token, expiresAt }),
    revoke: vi.fn(),
  };
  const response = await customerAuthHandler(
    request({ action: "verify", id, mobile: "09123456789", code: "123456" }),
    deps,
    true,
  );
  const cookie = response.headers.get("set-cookie");
  expect(cookie).toContain(`originalpal_customer_session=${token}`);
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/Secure/i);
  expect(cookie).toMatch(/SameSite=lax/i);
  expect(await response.json()).toEqual({ authenticated: true });
  expect(response.headers.get("cache-control")).toBe("private, no-store");
});

it("blocks cross-site requests and revokes the opaque token on sign-out", async () => {
  const deps = { issue: vi.fn(), signIn: vi.fn(), revoke: vi.fn() };
  const body = { action: "logout" };
  await expect(
    customerAuthHandler(
      request(body, { "sec-fetch-site": "cross-site" }),
      deps,
      true,
    ),
  ).resolves.toMatchObject({ status: 400 });
  expect(deps.revoke).not.toHaveBeenCalled();
  const response = await customerAuthHandler(
    request(body, { cookie: `originalpal_customer_session=${token}` }),
    deps,
    true,
  );
  expect(deps.revoke).toHaveBeenCalledExactlyOnceWith(token);
  expect(response.headers.get("set-cookie")).toMatch(/Max-Age=0/i);
});

it("reports the resend cooldown with the issued challenge", async () => {
  const deps = {
    issue: vi.fn().mockResolvedValue({ id, expiresAt }),
    signIn: vi.fn(),
    revoke: vi.fn(),
  };
  const response = await customerAuthHandler(
    request({ action: "issue", mobile: "09123456789" }),
    deps,
    true,
  );
  expect(await response.json()).toEqual({
    id,
    expiresAt: expiresAt.toISOString(),
    resendAfterSeconds: 60,
  });
});
