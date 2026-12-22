import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  serviceOrdersApi,
  type ServiceOrdersPageParams,
} from '../api/serviceOrdersApi';
import type {
  CreateServiceOrderRequest,
  ServiceOrder,
  ServiceOrderStatus,
} from '../model/serviceOrder.types';

const SERVICE_ORDERS_QUERY_KEY = ['service-orders'] as const;

export function useServiceOrders(params: ServiceOrdersPageParams = {}) {
  const page = params.page ?? 0;
  const size = params.size ?? 10;
  const sort = params.sort;

  return useQuery({
    queryKey: [...SERVICE_ORDERS_QUERY_KEY, { page, size, sort }],
    queryFn: () => serviceOrdersApi.list({ page, size, sort }),
    placeholderData: (previousData) => previousData,
  });
}

export function useCreateServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateServiceOrderRequest) =>
      serviceOrdersApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SERVICE_ORDERS_QUERY_KEY,
        refetchType: 'active',
      });
    },
  });
}

export function useUpdateServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ServiceOrder) => serviceOrdersApi.update(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SERVICE_ORDERS_QUERY_KEY,
        refetchType: 'active',
      });
    },
  });
}

export function useUpdateServiceOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: number;
      status: ServiceOrderStatus;
      order?: ServiceOrder;
    }) => {
      const currentOrder =
        params.order ?? (await serviceOrdersApi.findById(params.id));

      return serviceOrdersApi.update({
        ...currentOrder,
        status: params.status,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SERVICE_ORDERS_QUERY_KEY,
        refetchType: 'active',
      });
    },
  });
}

export function useDeleteServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (protocol: string) =>
      serviceOrdersApi.deleteByProtocol(protocol),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SERVICE_ORDERS_QUERY_KEY,
        refetchType: 'active',
      });
    },
  });
}