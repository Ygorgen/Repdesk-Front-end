import type { ServiceOrderStatus } from './serviceOrder.types';

export interface StatusOption {
  value: ServiceOrderStatus;
  label: string;
}

export const SERVICE_ORDER_STATUS_OPTIONS: StatusOption[] = [
  { value: 'RECEIVED', label: 'Recebido' },
  { value: 'ANALYSIS', label: 'Em análise' },
  { value: 'WAITING_APPROVAL', label: 'Aguardando aprovação' },
  { value: 'WAITING_PARTS', label: 'Aguardando peças' },
  { value: 'IN_REPAIR', label: 'Em reparo' },
  { value: 'READY', label: 'Pronto' },
  { value: 'DELIVERED', label: 'Entregue' },
];