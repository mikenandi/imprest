export interface ReceiptItem {
  description: string;
  quantity: number;
  amount: number;
}

export interface MerchantInfo {
  name?: string;
  address?: string;
  mobile?: string;
  tin?: string;
  vrn?: string;
  serialNo?: string;
  uin?: string;
  taxOffice?: string;
}

export interface CustomerInfo {
  name?: string;
  idType?: string;
  id?: string;
  mobile?: string;
}

export interface ReceiptMeta {
  number?: string;
  zNumber?: string;
  date?: string;
  time?: string;
}

export interface ReceiptTotals {
  totalExclTax?: number;
  totalTax?: number;
  totalInclTax?: number;
}

export interface ExtractedReceipt {
  merchant: MerchantInfo;

  customer: CustomerInfo;
  receipt: ReceiptMeta;
  totals: ReceiptTotals;
  verificationCode: string | null;
  items: ReceiptItem[];
}
