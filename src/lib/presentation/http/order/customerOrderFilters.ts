import { z } from "zod";
import { normalizeDigits } from "@/lib/domain/customer/phone";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/domain/order/order";

export type CustomerOrderSearch = {
  before?: string | string[];
  status?: string | string[];
};

export function parseCustomerOrderFilters(query: CustomerOrderSearch) {
  const cursor =
    typeof query.before === "string" ? normalizeDigits(query.before) : "";
  return {
    status: z.enum(ORDER_STATUSES).safeParse(query.status).data,
    before: /^[1-9]\d{0,9}$/.test(cursor) ? Number(cursor) : undefined,
  };
}

export function customerOrdersHref({
  status,
  before,
}: {
  status?: OrderStatus;
  before?: number;
}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (before !== undefined) params.set("before", String(before));
  return "/store/account/orders" + (params.size ? "?" + params : "");
}
