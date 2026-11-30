import { expect, it } from "vitest";
import { canUseDemoPayment } from "./demoPaymentEnvironment";

const preview = {
  NODE_ENV: "production",
  ENABLE_DEMO_PAYMENTS: "true",
  RUN_PREVIEW_SEED: "true",
  DATABASE_URL:
    "postgresql://preview:fixture@preview-db:5432/originalpal_preview",
  STOREFRONT_ORIGIN: "http://localhost:3100",
  JWT_SECRET: "fixture-preview-secret-long-enough",
  PREVIEW_CUSTOMER_MOBILE: "09000000000",
  PREVIEW_CUSTOMER_OTP: "123456",
};

it("allows the built demo only on the isolated reviewer stack", () => {
  expect(canUseDemoPayment(preview, true)).toBe(true);
  expect(
    canUseDemoPayment(
      {
        ...preview,
        DATABASE_URL: "postgresql://preview:fixture@db/originalpal",
      },
      true,
    ),
  ).toBe(false);
  expect(
    canUseDemoPayment(
      { ...preview, STOREFRONT_ORIGIN: "https://shop.example.test" },
      true,
    ),
  ).toBe(false);
  expect(canUseDemoPayment(preview, false)).toBe(false);
});

it("retains the opt-in development behavior", () => {
  expect(
    canUseDemoPayment(
      { NODE_ENV: "development", ENABLE_DEMO_PAYMENTS: "true" },
      true,
    ),
  ).toBe(true);
  expect(canUseDemoPayment({ NODE_ENV: "development" }, true)).toBe(false);
});
