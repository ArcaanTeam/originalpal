import { expect, it } from "vitest";
import { parseContactForm } from "./contactForm";

function form(fields: Record<string, string>) {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.set(key, value);
  return body;
}
const valid = {
  name: "  آوا نمونه ",
  email: "Ava@Example.test",
  subject: "پیگیری ارسال",
  message: "لطفاً وضعیت ارسال را بررسی کنید.",
};

it("normalizes visitor details and stores plain text", () => {
  expect(parseContactForm(form(valid))).toEqual({
    ...valid,
    name: "آوا نمونه",
    email: "ava@example.test",
  });
});

it("rejects invalid email and blank messages", () => {
  expect(parseContactForm(form({ ...valid, email: "invalid" }))).toBeNull();
  expect(parseContactForm(form({ ...valid, message: "  " }))).toBeNull();
});
