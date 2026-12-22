export type ServiceOrderStatus =
  | 'RECEIVED'
  | 'IN_ANALYSIS'
  | 'WAITING_APPROVAL'
  | 'IN_REPAIR'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED'
  | (string & {});

export interface ServiceOrder {
  id: number;
  clientName: string;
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
  observations: string | null;
  budgetAmount: number;
  deviceReceivedOn: string;
  estimatedCompletionTime: string | null;
  deliveredAt?: string | null;
}

export type CreateServiceOrderRequest = Omit<
  ServiceOrder,
  'id' | 'protocol' | 'deviceReceivedOn' | 'deliveredAt'
> & {
  protocol?: string;
  status?: ServiceOrderStatus;
  deviceReceivedOn?: string;
};