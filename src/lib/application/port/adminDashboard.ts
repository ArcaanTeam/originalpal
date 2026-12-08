export type AdminDashboardSnapshot = {
  orderCount: number;
  appliedPaymentToman: string;
  newCustomerCount: number;
  openTicketCount: number;
  recentOrders: {
    id: string;
    number: number;
    status: import("@/lib/domain/order/order").OrderStatus;
    payableToman: string;
    createdAt: Date;
  }[];
};
