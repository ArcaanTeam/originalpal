import { expect, it } from "vitest";
import { createCustomerOtpCrypto } from "./customerOtpCrypto";

it("binds the challenge digest to its ID, mobile, and code", () => {
  const crypto = createCustomerOtpCrypto(
    "test-secret-minimum-length-32-characters",
  );
  const code = crypto.generate();
  expect(code).toMatch(/^\d{6}$/);
  const digest = crypto.digest("challenge-a", "09123456789", code);
  expect(crypto.matches("challenge-a", "09123456789", code, digest)).toBe(true);
  expect(crypto.matches("challenge-b", "09123456789", code, digest)).toBe(
    false,
  );
  expect(crypto.matches("challenge-a", "09123456780", code, digest)).toBe(
    false,
  );
  expect(crypto.matches("challenge-a", "09123456789", code, "bad hash")).toBe(
    false,
  );
});
