import { expect, it } from "vitest";
import { getPreviewCustomerAuth } from "./previewCustomerAuth";

const preview = {
  RUN_PREVIEW_SEED: "true",
  DATABASE_URL:
    "postgresql://preview:fixture@preview-db:5432/originalpal_preview",
  STOREFRONT_ORIGIN: "http://localhost:3100",
  JWT_SECRET: "sample-preview-jwt-secret-long-enough",
  PREVIEW_CUSTOMER_OTP: "123456",
  PREVIEW_CUSTOMER_MOBILE: "09000000000",
};

it("enables the configured account only on the isolated local preview", () => {
  expect(getPreviewCustomerAuth(preview)).toMatchObject({
    mobile: preview.PREVIEW_CUSTOMER_MOBILE,
    code: preview.PREVIEW_CUSTOMER_OTP,
  });
});

it.each([
  { RUN_PREVIEW_SEED: "false" },
  { DATABASE_URL: "postgresql://preview:fixture@localhost:5432/originalpal" },
  { STOREFRONT_ORIGIN: "https://example.test" },
  { PREVIEW_CUSTOMER_OTP: "invalid" },
])("disables preview sign-in for %o", (override) => {
  expect(getPreviewCustomerAuth({ ...preview, ...override })).toBeNull();
});
