import { expect, it } from "vitest";
import { parseNewsletterForm } from "./newsletterForm";

function form(email: string, consent?: string) {
  const result = new FormData();
  result.set("email", email);
  if (consent) result.set("consent", consent);
  return result;
}

it("normalizes an email only when the shopper explicitly consents", () => {
  expect(parseNewsletterForm(form("  Shopper@Example.test ", "on"))).toBe(
    "shopper@example.test",
  );
  expect(parseNewsletterForm(form("Shopper@Example.test"))).toBeNull();
  expect(parseNewsletterForm(form("Shopper@Example.test", "no"))).toBeNull();
  expect(parseNewsletterForm(form("bad-address", "on"))).toBeNull();
});
