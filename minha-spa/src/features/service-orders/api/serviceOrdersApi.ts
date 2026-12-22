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
  direction?: 'asc' | 'desc';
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

function toPage<T>(
  data: PageResponse<T> | T[],
  page: number,
  size: number,
): PageResponse<T> {
  if (!Array.isArray(data)) return data;

  return {
    content: data,
    number: page,
    size,
    totalElements: data.length,
    totalPages: data.length === 0 ? 0 : 1,
    first: page === 0,
    last: true,
  };
}

export const serviceOrdersApi = {
  list: async (
    params: ServiceOrdersPageParams = {},
  ): Promise<PageResponse<ServiceOrder>> => {
    const { page = 0, size = 10, direction = 'desc' } = params;
    const { data } = await http.get<PageResponse<ServiceOrder> | ServiceOrder[]>(
      '/service-orders/all',
      {
        params: {
          page,
          size,
          direction,
        },
      },
    );

    return toPage(data, page, size);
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

    return toPage(response.data, page, size);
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

  findByDate: async (
    date: string,
    params: Omit<FindServiceOrdersByStatusParams, 'status'> = {},
  ): Promise<PageResponse<ServiceOrder>> => {
    const { page = 0, size = 5, direction = 'desc' } = params;
    // Formato esperado pelo @DateTimeFormat(pattern = "dd-MM-yyyy")
    const response = await http.get<PageResponse<ServiceOrder> | ServiceOrder[]>(
      '/service-orders/date',
      {
        params: { date, page, size, direction },
        validateStatus: (status) => status === 200 || status === 204,
      },
    );

    if (response.status === 204 || !response.data) {
      return createEmptyPage<ServiceOrder>(page, size);
    }
    return toPage(response.data, page, size);
  },

  findByMonth: async (
    month: string,
    params: Omit<FindServiceOrdersByStatusParams, 'status'> = {},
  ): Promise<PageResponse<ServiceOrder>> => {
    const { page = 0, size = 5, direction = 'desc' } = params;
    // Formato esperado pelo @DateTimeFormat(pattern = "MM-yyyy")
    const response = await http.get<PageResponse<ServiceOrder> | ServiceOrder[]>(
      '/service-orders/month',
      {
        params: { month, page, size, direction },
        validateStatus: (status) => status === 200 || status === 204,
      },
    );

    if (response.status === 204 || !response.data) {
      return createEmptyPage<ServiceOrder>(page, size);
    }
    return toPage(response.data, page, size);
  },

  create: async (payload: CreateServiceOrderRequest): Promise<ServiceOrder> => {
    const { data } = await http.post<ServiceOrder>('/service-orders', payload);
    return data;
  },

  update: async (payload: ServiceOrder): Promise<ServiceOrder> => {
    const { data } = await http.put<ServiceOrder>('/service-orders', payload);
    return data;
  },

  updateStatus: async (
    protocol: string,
    status: ServiceOrderStatus,
  ): Promise<ServiceOrder> => {
    const { data } = await http.patch<ServiceOrder>(
      `/service-orders/${encodeURIComponent(protocol)}/status`,
      { status },
    );
    return data;
  },

  deleteByProtocol: async (protocol: string): Promise<void> => {
    await http.delete(`/service-orders/${encodeURIComponent(protocol)}`);
  },
};