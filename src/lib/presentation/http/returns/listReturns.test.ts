import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { customerSessionCookie } from "@/lib/presentation/http/customer/customerAuth";
import { listReturnsHandler } from "./listReturns";

const url = "https://example.test/api/store/customer/returns";

it("rejects guests without querying returns", async () => {
  const list = vi.fn();
  const response = await listReturnsHandler(new NextRequest(url), {
    list,
    readCustomer: async () => null,
  });
  expect(response.status).toBe(401);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(list).not.toHaveBeenCalled();
});

it("uses the authenticated customer and ignores a supplied customer ID", async () => {
  const list = vi.fn().mockResolvedValue([]);
  const response = await listReturnsHandler(
    new NextRequest(url + "?customerId=other", {
      headers: { cookie: `${customerSessionCookie}=${"a".repeat(43)}` },
    }),
    { list, readCustomer: async () => ({ id: "owner" }) },
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await response.json()).toEqual({ items: [] });
  expect(list).toHaveBeenCalledExactlyOnceWith("owner");
});
