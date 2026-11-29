import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { ReturnReviewRepository } from "@/lib/application/port/returns";
import {
  staffReturnPreviousStatus,
  type StaffReturnStatus,
} from "@/lib/domain/order/returns";

export function reviewReturn(repository: ReturnReviewRepository) {
  return async (id: string, status: StaffReturnStatus) => {
    const changed = await repository.compareAndSet(
      id,
      staffReturnPreviousStatus[status],
      status,
    );
    if (changed) return;
    if (!(await repository.exists(id)))
      throw notFound("return_not_found", "return request not found");
    throw conflict(
      "return_state_conflict",
      "return request status has changed",
    );
  };
}
