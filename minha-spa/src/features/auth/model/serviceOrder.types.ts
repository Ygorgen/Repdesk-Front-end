export type ServiceOrderStatus =
  | 'OPEN'
  | 'DIAGNOSING'
  | 'WAITING_APPROVAL'
  | 'IN_REPAIR'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELED';

export type PaymentMethod = 'PIX' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'CASH';

export interface PaymentEntry {
  method: PaymentMethod;
  amount: number;
}

export interface ServiceOrder {
  id: string;
  protocol: string;
  customerName: string;
  deviceModel: string;
  reportedIssue: string;
  status: ServiceOrderStatus;
  totalAmount: number;
  payments: PaymentEntry[];
  createdAt: string;
}

export interface CreateServiceOrderRequest {
  customerName: string;
  deviceModel: string;
  reportedIssue: string;
  totalAmount: number;
}