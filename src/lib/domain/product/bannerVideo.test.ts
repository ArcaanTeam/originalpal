import { expect, it } from "vitest";
import { isBannerVideo } from "./bannerVideo";

it("recognizes only local catalog MP4 URLs generated for banners", () => {
  const name = "12345678-1234-1234-1234-123456789abc--banner.mp4";
  expect(isBannerVideo(`/api/store/catalog-media/${name}`)).toBe(true);
  expect(isBannerVideo(`https://example.com/${name}`)).toBe(false);
  expect(isBannerVideo(`/api/store/catalog-media/${name}?x=1`)).toBe(false);
});
