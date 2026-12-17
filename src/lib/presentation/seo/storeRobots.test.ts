import { expect, it } from "vitest";
import { buildStoreRobots } from "./storeRobots";
import { buildStoreSitemap } from "./storeSitemap";

it("keeps all preview and unconfigured environments out of crawling", () => {
  const closed = { rules: { userAgent: "*", disallow: "/" } };
  expect(buildStoreRobots("http://localhost:3100", true)).toEqual(closed);
  expect(buildStoreRobots(undefined, false)).toEqual(closed);
});

it("allows every sitemap path while excluding the private review form", () => {
  const origin = "https://shop.example";
  const robots = buildStoreRobots(origin, false);
  const paths = buildStoreSitemap(
    origin,
    [{ slug: "camera", status: "Published", updatedAt: new Date(0) }],
    [{ slug: "cameras" }],
    undefined,
    [{ slug: "guide", publishAt: new Date(0) }],
    [{ slug: "shipping", updatedAt: new Date(0) }],
  ).map(({ url }) => new URL(url).pathname);
  expect(robots.sitemap).toBe(origin + "/sitemap.xml");
  expect(robots.rules).toMatchObject({
    disallow: ["/", "/store/product/*/review"],
  });
  const allow = robots.rules.allow ?? [];
  for (const path of paths) {
    expect(
      allow.some((rule) =>
        rule.endsWith("$") ? path === rule.slice(0, -1) : path.startsWith(rule),
      ),
      path,
    ).toBe(true);
  }
});

it("allows public catalog images without opening other API routes", () => {
  const { rules } = buildStoreRobots("https://shop.example", false);
  expect(rules.allow).toContain("/api/store/catalog-media/");
  expect(rules.allow).not.toContain("/api/");
});
