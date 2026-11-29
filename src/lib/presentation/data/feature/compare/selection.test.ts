import { expect, it } from "vitest";
import { parseSelection, toggleSelection } from "./selection";

it("keeps unique slugs in order and caps the comparison at four products", () => {
  const items = ["one", "two", "three", "four"];
  expect(
    parseSelection([
      "one",
      "one",
      "../private",
      "two",
      99,
      "three",
      "four",
      "five",
    ]),
  ).toEqual(items);
  expect(toggleSelection(items, "five")).toBe(items);
  expect(toggleSelection(items, "two")).toEqual(["one", "three", "four"]);
});
