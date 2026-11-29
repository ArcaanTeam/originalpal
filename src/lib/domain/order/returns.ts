export const STAFF_RETURN_STATUSES = [
  "approved",
  "rejected",
  "received",
] as const;
export type StaffReturnStatus = (typeof STAFF_RETURN_STATUSES)[number];
export type StaffReturnAction = StaffReturnStatus | "refund_to_wallet";
export type ReturnStatus = "requested" | StaffReturnStatus | "refunded";

export const staffReturnPreviousStatus = {
  approved: "requested",
  rejected: "requested",
  received: "approved",
} as const satisfies Record<StaffReturnStatus, ReturnStatus>;
