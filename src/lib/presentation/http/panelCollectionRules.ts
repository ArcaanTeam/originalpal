import { ORDER_STATUSES } from "@/lib/domain/order/order";
import { STAFF_RETURN_STATUSES } from "@/lib/domain/order/returns";
import { ticketPriorities, ticketStatuses } from "@/lib/domain/support/ticket";

export const staffOrderCollectionRules = {
  sorts: ["number", "status", "date", "total"],
  filters: { status: ORDER_STATUSES },
};
export const staffReturnCollectionRules = {
  sorts: ["productName", "orderNumber", "status", "quantity", "date"],
  filters: { status: ["requested", ...STAFF_RETURN_STATUSES, "refunded"] },
};
export const staffTicketCollectionRules = {
  sorts: ["subject", "status", "priority", "customer", "date"],
  filters: { status: ticketStatuses, priority: ticketPriorities },
};
export const staffContactCollectionRules = {
  sorts: ["subject", "name", "date"],
};

export const pendingReviewCollectionRules = {
  sorts: ["title", "product", "rating", "author", "createdAt"],
};
