const profile = "/store/account/profile";
const productDestination =
  /^\/store\/product\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/review|#(?:product-reviews|product-questions|product-wishlist))?$/;
const accountDestination =
  /^\/store\/account\/(?:addresses|messages|orders|profile\/edit|returns|reviews|wallet|wishlist)$/;

export function customerReturnTo(value: string | string[] | undefined) {
  if (typeof value !== "string" || value.length > 300) return undefined;
  if (/\s/.test(value)) return undefined;
  return value === "/store/cart" ||
    value === "/store/checkout/shipping" ||
    productDestination.test(value) ||
    accountDestination.test(value)
    ? value
    : undefined;
}

export function customerSignInHref(returnTo: string) {
  return profile + "?" + new URLSearchParams({ returnTo });
}
