import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  serviceOrdersApi,
  type FindServiceOrdersByStatusParams,
  type ServiceOrdersPageParams,
} from '../api/serviceOrdersApi';
import type {
  CreateServiceOrderRequest,
  ServiceOrder,
  ServiceOrderStatus,
} from '../model/serviceOrder.types';

export const SERVICE_ORDERS_QUERY_KEY = ['service-orders'] as const;

export function useServiceOrders(
  params: ServiceOrdersPageParams = {},
  enabled = true,
) {
  const { page = 0, size = 10, direction = 'desc' } = params;

  return useQuery({
    queryKey: [...SERVICE_ORDERS_QUERY_KEY, 'list', page, size, direction],
    queryFn: () => serviceOrdersApi.list({ page, size, direction }),
    enabled,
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

export function useCreateServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateServiceOrderRequest) =>
      serviceOrdersApi.create(request),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}

export function useUpdateServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (order: ServiceOrder) => serviceOrdersApi.update(order),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}

export function useUpdateServiceOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      status,
      order,
    }: {
      status: ServiceOrderStatus;
      order: ServiceOrder;
    }) => serviceOrdersApi.updateStatus(order.protocol, status),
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