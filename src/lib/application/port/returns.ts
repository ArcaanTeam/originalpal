import type {
  ReturnStatus,
  StaffReturnStatus,
} from "@/lib/domain/order/returns";

export interface CustomerReturn {
  id: string;
  orderId: string;
  orderNumber: number;
  variantId: string;
  productName: string;
  quantity: number;
  reason: string;
  description: string;
  status: ReturnStatus;
  walletRefundToman: string | null;
  evidenceIds: string[];
  createdAt: Date;
}

export type ListCustomerReturns = (
  customerId: string,
) => Promise<CustomerReturn[]>;

export interface ReturnReviewRepository {
  compareAndSet(
    id: string,
    previous: ReturnStatus,
    next: StaffReturnStatus,
  ): Promise<boolean>;
  exists(id: string): Promise<boolean>;
}

export interface WalletRefundCommand {
  returnId: string;
  actorId: string;
}

export interface WalletRefundBasis {
  customerId: string | null;
  status: ReturnStatus;
  quantity: number;
  priceToman: number;
  precedingItemsToman: string;
  itemsTotalToman: string;
  itemsDiscountToman: string;
  payableToman: string;
  paidToman: string | null;
}

export interface WalletRefundRepository {
  findRefundBasis(id: string): Promise<WalletRefundBasis | null>;
  creditRefund(
    command: WalletRefundCommand & {
      customerId: string;
      amountToman: string;
    },
  ): Promise<boolean>;
}

export interface SaveReturnEvidence {
  returnId: string;
  customerId: string;
  mediaType: string;
  bytes: Uint8Array;
}

export interface AddStaffReturnNote {
  returnId: string;
  actorId: string;
  author: string;
  note: string;
}
