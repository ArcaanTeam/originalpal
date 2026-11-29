import { cookies } from "next/headers";
import "server-only";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "./customerAuth";

export async function customerFromCookies() {
  const jar = await cookies();
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  return token ? readCustomerSession(token) : null;
}
