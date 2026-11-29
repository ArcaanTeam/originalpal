import { expect, it } from "vitest";
import { shippingAddressSchema } from "./shippingAddressSchema";

it("normalizes saved address details exactly as checkout does", () => {
  const address = {
    recipient: " آوا ",
    mobile: "۰۹۱۲۳۴۵۶۷۸۹",
    province: " تهران ",
    city: "تهران",
    addressLine: "خیابان نمونه",
    postalCode: "۰۱۲۳۴۵۶۷۸۹",
  };
  expect(shippingAddressSchema.parse(address)).toMatchObject({
    recipient: "آوا",
    mobile: "09123456789",
    province: "تهران",
    postalCode: "0123456789",
  });
  expect(
    shippingAddressSchema.safeParse({ ...address, postalCode: "123" }).success,
  ).toBe(false);
});
