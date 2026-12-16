import { http } from '../../../shared/api/http';
import type {
  CreateServiceOrderRequest,
  ServiceOrder,
} from '../model/serviceOrder.types';

export const serviceOrdersApi = {
  list: async (): Promise<ServiceOrder[]> => {
    const { data } = await http.get<ServiceOrder[]>('/service-orders/all');
    return Array.isArray(data) ? data : [];
  },

  findById: async (id: number): Promise<ServiceOrder> => {
    const { data } = await http.get<ServiceOrder>(`/service-orders/${id}`);
    return data;
  },

  findByProtocol: async (protocol: string): Promise<ServiceOrder> => {
    const { data } = await http.get<ServiceOrder>(
      `/service-orders/protocol/${encodeURIComponent(protocol)}`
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