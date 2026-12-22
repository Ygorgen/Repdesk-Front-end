import { http } from '../../../shared/api/http';
import type {
  CreateServiceOrderRequest,
  ServiceOrder,
  ServiceOrderStatus,
} from '../model/serviceOrder.types';

export interface PageResponse<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ServiceOrdersPageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export interface FindServiceOrdersByStatusParams {
  status: ServiceOrderStatus;
  page?: number;
  size?: number;
  direction?: 'asc' | 'desc';
}

function createEmptyPage<T>(page = 0, size = 5): PageResponse<T> {
  return {
    content: [],
    number: page,
    size,
    totalElements: 0,
    totalPages: 0,
    first: page === 0,
    last: true,
  };
}

export const serviceOrdersApi = {
  list: async (
    params: ServiceOrdersPageParams = {},
  ): Promise<PageResponse<ServiceOrder>> => {
    const { page = 0, size = 10, sort } = params;
    const { data } = await http.get<PageResponse<ServiceOrder> | ServiceOrder[]>(
      '/service-orders/all',
      {
        params: {
          page,
          size,
          ...(sort ? { sort } : {}),
        },
      },
    );

    if (Array.isArray(data)) {
      return {
        content: data,
        number: 0,
        size: data.length,
        totalElements: data.length,
        totalPages: 1,
        first: true,
        last: true,
      };
    }

    return data;
  },

  findByStatus: async (
    params: FindServiceOrdersByStatusParams,
  ): Promise<PageResponse<ServiceOrder>> => {
    const { status, page = 0, size = 5, direction = 'desc' } = params;

    const response = await http.get<PageResponse<ServiceOrder> | ServiceOrder[]>(
      '/service-orders/status',
      {
        params: {
          status,
          page,
          size,
          direction,
        },
        validateStatus: (s) => s === 200 || s === 204,
      },
    );

    if (response.status === 204 || !response.data) {
      return createEmptyPage<ServiceOrder>(page, size);
    }

    if (Array.isArray(response.data)) {
      return {
        content: response.data,
        number: 0,
        size: response.data.length,
        totalElements: response.data.length,
        totalPages: 1,
        first: true,
        last: true,
      };
    }

    return response.data;
  },

  findById: async (id: number): Promise<ServiceOrder> => {
    const { data } = await http.get<ServiceOrder>(`/service-orders/${id}`);
    return data;
  },

  findByProtocol: async (protocol: string): Promise<ServiceOrder> => {
    const { data } = await http.get<ServiceOrder>(
      `/service-orders/protocol/${encodeURIComponent(protocol)}`,
    );
    return data;
  },

  findByDate: async (date: string): Promise<ServiceOrder[]> => {
    // Formato esperado pelo @DateTimeFormat(pattern = "dd-MM-yyyy")
    const { data } = await http.get<ServiceOrder[]>('/service-orders/date', {
      params: { date },
    });
    return Array.isArray(data) ? data : [];
  },

  findByMonth: async (month: string): Promise<ServiceOrder[]> => {
    // Formato esperado pelo @DateTimeFormat(pattern = "MM-yyyy")
    const { data } = await http.get<ServiceOrder[]>('/service-orders/month', {
      params: { month },
    });
    return Array.isArray(data) ? data : [];
  },

  create: async (payload: CreateServiceOrderRequest): Promise<ServiceOrder> => {
    const { data } = await http.post<ServiceOrder>('/service-orders', payload);
    return data;
  },

  update: async (payload: ServiceOrder): Promise<ServiceOrder> => {
    const { data } = await http.put<ServiceOrder>('/service-orders', payload);
    return data;
  },

  deleteByProtocol: async (protocol: string): Promise<void> => {
    await http.delete(`/service-orders/${encodeURIComponent(protocol)}`);
  },
};