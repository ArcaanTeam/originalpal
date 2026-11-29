import { expect, it } from "vitest";
import { normalizeDisplayName } from "./profile";

it("normalizes a display name while preserving Persian joiners", () => {
  expect(normalizeDisplayName("  نازنین   نیک‌نام ")).toBe("نازنین نیک‌نام");
  expect(normalizeDisplayName("  ")).toBe("");
  expect(normalizeDisplayName("a".repeat(121))).toBeNull();
  expect(normalizeDisplayName("a\u0000b")).toBeNull();
});
