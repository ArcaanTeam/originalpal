import type { NextRequest } from "next/server";
import { z } from "zod";

export const guestCartCookie = "originalpal_guest_cart";

export function parseGuestCartToken(value: string | undefined) {
  return z.uuidv4().safeParse(value).data;
}

export function readGuestCartCookie(request: NextRequest) {
  return parseGuestCartToken(request.cookies.get(guestCartCookie)?.value);
}
