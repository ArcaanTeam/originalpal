import { expect, it } from "vitest";
import { parseFaqForm } from "./parseFaqForm";

const fields = {
  id: "",
  question: "  ارسال چقدر طول می‌کشد؟  ",
  answer: " بررسی کنید. ",
  position: "20",
};
function data(input: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(input)) form.set(key, value);
  return form;
}

it("normalizes text and defaults to a private draft", () => {
  expect(parseFaqForm(data(fields))).toEqual({
    id: "",
    question: "ارسال چقدر طول می‌کشد؟",
    answer: "بررسی کنید.",
    position: 20,
    published: false,
  });
});

it("requires explicit publishing and rejects invalid updates and ordering", () => {
  expect(parseFaqForm(data({ ...fields, published: "on" }))?.published).toBe(
    true,
  );
  expect(parseFaqForm(data({ ...fields, id: "not-an-id" }))).toBeNull();
  expect(parseFaqForm(data({ ...fields, position: "-1" }))).toBeNull();
  expect(parseFaqForm(data({ ...fields, question: "   " }))).toBeNull();
});
