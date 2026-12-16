import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { serviceOrdersApi } from '../api/serviceOrdersApi';
import type {
  CreateServiceOrderRequest,
  ServiceOrder,
  ServiceOrderStatus,
} from '../model/serviceOrder.types';

const SERVICE_ORDERS_QUERY_KEY = ['service-orders'] as const;

export function useServiceOrders() {
  return useQuery({
    queryKey: SERVICE_ORDERS_QUERY_KEY,
    queryFn: () => serviceOrdersApi.list(),
  });
}

export function useCreateServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateServiceOrderRequest) =>
      serviceOrdersApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}

export function useUpdateServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ServiceOrder) => serviceOrdersApi.update(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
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
      queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}

export function useDeleteServiceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (protocol: string) =>
      serviceOrdersApi.deleteByProtocol(protocol),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });
    },
  });
}