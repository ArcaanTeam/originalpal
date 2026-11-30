import { expect, it } from "vitest";
import { compareSpecificationRows } from "./compareSpecificationRows";

it("matches rows by specification key and shows missing values in the correct column", () => {
  expect(
    compareSpecificationRows([
      [
        { key: "battery", label: "باتری", value: "۴۰ ساعت" },
        { key: "anc", label: "حذف نویز", value: "دارد" },
      ],
      [
        { key: "battery", label: "شارژدهی", value: "۳۰ ساعت" },
        { key: "weight", label: "وزن", value: "۱۵۰ گرم" },
      ],
    ]),
  ).toEqual([
    { key: "battery", label: "باتری", values: ["۴۰ ساعت", "۳۰ ساعت"] },
    { key: "anc", label: "حذف نویز", values: ["دارد", "—"] },
    { key: "weight", label: "وزن", values: ["—", "۱۵۰ گرم"] },
  ]);
});
