import { expect, it } from "vitest";
import { parseCheckoutAddress } from "./checkoutAddressForm";

it("validates the label and normalizes the address using checkout rules", () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    label: "  خانه  ",
    recipient: "آوا نمونه",
    mobile: "۰۹۰۰۰۰۰۰۰۰۰",
    postalCode: "۱۲۳۴۵۶۷۸۹۰",
    province: "تهران",
    city: "تهران",
    addressLine: "خیابان نمونه",
    id: "ignored",
  }))
    form.set(key, value);
  expect(parseCheckoutAddress(form)).toMatchObject({
    label: "خانه",
    address: { mobile: "09000000000", postalCode: "1234567890" },
  });
  form.set("label", "");
  expect(parseCheckoutAddress(form)).toBeNull();
});
