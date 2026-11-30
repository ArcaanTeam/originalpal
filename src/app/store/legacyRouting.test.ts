import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

vi.mock(
  "@/lib/infrastructure/persistence/product/drizzleProductRepository",
  () => ({ DrizzleProductRepository: vi.fn() }),
);

it("redirects legacy search links before streaming and preserves repeated filters", async () => {
  const request = new NextRequest(
    "http://localhost/store/search/filters?q=Soundcore&brand=sony&brand=anker",
  );
  const response = await proxy(request);
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe(
    "http://localhost/store/search?q=Soundcore&brand=sony&brand=anker",
  );
});
