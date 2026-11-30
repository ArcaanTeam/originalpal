import { z } from "zod";

const searchStates = new Set(["filters", "sort", "suggestions", "empty"]);

export function storeLegacyDestination(
  segments: string[],
  query: Record<string, string | string[] | undefined>,
): string | null {
  const path = segments.join("/");
  if (
    segments.length === 2 &&
    segments[0] === "search" &&
    searchStates.has(segments[1])
  ) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined) continue;
      for (const item of Array.isArray(value) ? value : [value]) {
        params.append(key, item);
      }
    }
    const search = params.toString();
    return search ? "/store/search?" + search : "/store/search";
  }
  if (path === "cart/empty") return "/store/cart";
  if (path === "login" || path === "login/verify")
    return "/store/account/profile";
  if (
    segments.length === 3 &&
    segments[0] === "account" &&
    segments[1] === "orders"
  ) {
    const id = z.uuid().safeParse(segments[2]);
    return id.success ? "/store/orders/" + id.data : null;
  }
  if (path === "reviews/write") {
    const slug = query.product;
    if (typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return "/store/product/" + slug + "/review";
    }
  }
  return null;
}
