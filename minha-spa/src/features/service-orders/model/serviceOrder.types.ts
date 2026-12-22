export type ServiceOrderStatus =
  | 'RECEIVED'
  | 'ANALYSIS'
  | 'WAITING_APPROVAL'
  | 'WAITING_PARTS'
  | 'IN_REPAIR'
  | 'READY'
  | 'DELIVERED';

export type PaymentMethod = 'PIX' | 'CREDIT' | 'DEBIT' | 'CASH';

export interface ServiceOrder {
  id: number;
  clientName: string;
  deviceModel?: string | null;
  protocol: string;
  contactNumber: string;
  status: ServiceOrderStatus;
  problem: string;
  turnsOn: boolean;
  screenWorking: boolean;
  touchWorking: boolean;
  chargingWorking: boolean;
  physicalDamage: boolean;
  wetDevice: boolean;
  observations?: string | null;
  budgetAmount: number;
  paymentMethod?: PaymentMethod | null;
  paymentAmount?: number | null;
  secondPaymentMethod?: PaymentMethod | null;
  secondPaymentAmount?: number | null;
  deviceReceivedOn: string;
  estimatedCompletionTime: string | null;
  deliveredAt?: string | null;
}

export type CreateServiceOrderRequest = Omit<
  ServiceOrder,
  | 'id'
  | 'protocol'
  | 'status'
  | 'deviceReceivedOn'
  | 'deliveredAt'
  | 'deviceModel'
  | 'observations'
  | 'estimatedCompletionTime'
  | 'paymentMethod'
  | 'paymentAmount'
  | 'secondPaymentMethod'
  | 'secondPaymentAmount'
> & {
  deviceModel: string;
  observations?: string | null;
  estimatedCompletionTime?: string | null;
  paymentMethod?: PaymentMethod | null;
  paymentAmount?: number | null;
  secondPaymentMethod?: PaymentMethod | null;
  secondPaymentAmount?: number | null;
};