import "server-only";
import { DEFAULT_PAGE_SIZE } from "@/lib/application/collection/collection";
import { notFound } from "@/lib/application/errors";
import type {
  AdminOrderDetail,
  AdminOrderRow,
} from "@/lib/application/port/order";

const PAGE_SIZE = DEFAULT_PAGE_SIZE;

export function readAdminOrdersUseCase(
  list: (before: number | undefined, limit: number) => Promise<AdminOrderRow[]>,
) {
  return async (before?: number) => {
    const rows = await list(before, PAGE_SIZE + 1);
    const orders = rows.slice(0, PAGE_SIZE);
    return {
      orders,
      nextBefore: rows.length > PAGE_SIZE ? orders.at(-1)?.number : undefined,
    };
  };
}

export function readAdminOrderUseCase(
  find: (id: string) => Promise<AdminOrderDetail | null>,
) {
  return async (id: string) => {
    const order = await find(id);
    if (!order) throw notFound("order_not_found", "order not found");
    return order;
  };
}
