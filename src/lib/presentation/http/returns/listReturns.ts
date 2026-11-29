import type { NextRequest } from "next/server";
import { unauthorized } from "@/lib/application/errors";
import type { ListCustomerReturns } from "@/lib/application/port/returns";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { writeError } from "@/lib/presentation/http/errors";

const headers = { "Cache-Control": "private, no-store" };

export async function listReturnsHandler(
  request: NextRequest,
  deps: {
    readCustomer(token: string): Promise<{ id: string } | null>;
    list: ListCustomerReturns;
  },
) {
  try {
    const token = parseCustomerSessionToken(
      request.cookies.get(customerSessionCookie)?.value,
    );
    const customer = token ? await deps.readCustomer(token) : null;
    if (!customer) {
      throw unauthorized(
        "customer sign-in required",
        "customer_sign_in_required",
      );
    }
    return Response.json({ items: await deps.list(customer.id) }, { headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
