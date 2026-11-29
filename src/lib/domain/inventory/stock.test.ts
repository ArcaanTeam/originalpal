import { expect, it } from "vitest";
import { adjustOnHand } from "./stock";

it("preserves reserved stock and rejects invalid adjustments", () => {
  expect(adjustOnHand({ onHand: 10, reserved: 4 }, -6)).toBe(4);
  expect(() => adjustOnHand({ onHand: 10, reserved: 4 }, -7)).toThrow();
  expect(() => adjustOnHand({ onHand: 10, reserved: 4 }, 0)).toThrow();
  expect(() => adjustOnHand({ onHand: 10, reserved: 4 }, 1.5)).toThrow();
});
