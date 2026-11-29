export interface WalletCredit {
  id: string;
  orderId: string;
  orderNumber: number;
  amountToman: string;
  balanceAfterToman: string;
  createdAt: Date;
}

export interface CustomerWallet {
  balanceToman: string;
  credits: WalletCredit[];
}
