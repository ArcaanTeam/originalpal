import { expect, it, vi } from "vitest";
import { handleOrderExpiry } from "./expiryJob";

const secret = "fixture-credential-with-at-least-32-characters";
const request = (authorization?: string) =>
  new Request("http://localhost/api/internal/orders/expire", {
    method: "POST",
    headers: authorization ? { authorization } : {},
  });

it("requires the distinct job credential and treats disabled expiry as unavailable", async () => {
  const run = vi.fn();
  expect((await handleOrderExpiry(request(), undefined, run)).status).toBe(404);
  expect(
    (await handleOrderExpiry(request("Bearer invalid"), secret, run)).status,
  ).toBe(401);
  expect(run).not.toHaveBeenCalled();
});

it("reports a failed batch so a scheduler can detect it", async () => {
  const counts = { scanned: 2, released: 1, skipped: 0, failed: 1 };
  const run = vi.fn().mockResolvedValue(counts);
  const response = await handleOrderExpiry(
    request(`Bearer ${secret}`),
    secret,
    run,
  );
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual(counts);
  expect(response.headers.get("cache-control")).toBe("no-store");
});
