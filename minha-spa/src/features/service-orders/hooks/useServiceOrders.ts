import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  serviceOrdersApi,
  type FindServiceOrdersByStatusParams,
  type ServiceOrdersPageParams,
} from '../api/serviceOrdersApi';
import type { ServiceOrder, ServiceOrderStatus } from '../model/serviceOrder.types';

export const SERVICE_ORDERS_QUERY_KEY = ['service-orders'] as const;

export function useServiceOrders(params: ServiceOrdersPageParams = {}) {
  const { page = 0, size = 10, sort } = params;

  return useQuery({
    queryKey: [...SERVICE_ORDERS_QUERY_KEY, 'list', page, size, sort ?? ''],
    queryFn: () => serviceOrdersApi.list({ page, size, sort }),
  });
}

export function useServiceOrdersByStatus(
  params: FindServiceOrdersByStatusParams | null,
) {
  return useQuery({
    queryKey: [
      ...SERVICE_ORDERS_QUERY_KEY,
      'status',
      params?.status ?? '',
      params?.page ?? 0,
      params?.size ?? 5,
      params?.direction ?? 'desc',
    ],
    queryFn: () => serviceOrdersApi.findByStatus(params!),
    enabled: Boolean(params?.status),
  });
}

export function useUpdateServiceOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      status,
      order,
    }: {
      id?: number;
      status: ServiceOrderStatus;
      order: ServiceOrder;
    }) => serviceOrdersApi.update({ ...order, status }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}

export function useDeleteServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (protocol: string) => serviceOrdersApi.deleteByProtocol(protocol),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}