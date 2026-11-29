export interface StockAdjustment {
  id: string;
  variantId: string;
  actorId: string;
  delta: number;
  reason: string;
  balanceAfter: number;
  createdAt: Date;
}

export interface InventoryWriteRepository {
  lockVariant(variantId: string): Promise<boolean>;
  findAdjustment(id: string): Promise<StockAdjustment | null>;
  getBalance(
    variantId: string,
  ): Promise<{ onHand: number; reserved: number } | null>;
  saveOnHand(variantId: string, onHand: number): Promise<void>;
  appendAdjustment(adjustment: StockAdjustment): Promise<boolean>;
}

export type InventoryTransaction = <T>(
  operation: (repository: InventoryWriteRepository) => Promise<T>,
) => Promise<T>;

export interface InventoryItem {
  variantId: string;
  sku: string;
  name: string;
  onHand: number;
  reserved: number;
  lowThreshold: number;
}
