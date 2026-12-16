import { useEffect, useState } from 'react';
import { serviceOrdersApi } from '../api/serviceOrdersApi';
import type { ServiceOrder } from '../model/serviceOrder.types';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value ?? 0);
}

function getChecklistSummary(order: ServiceOrder): string {
  const items: string[] = [];
  if (!order.turnsOn) items.push('Não liga');
  if (!order.screenWorking) items.push('Sem imagem');
  if (!order.touchWorking) items.push('Touch falhando');
  if (!order.chargingWorking) items.push('Não carrega');
  if (order.physicalDamage) items.push('Avaria física');
  if (order.wetDevice) items.push('Contato c/ líquido');
  return items.length > 0 ? items.join(' • ') : 'Tudo OK na entrada';
}

export function ServiceOrdersList() {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await serviceOrdersApi.list();
      setOrders(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Falha ao buscar ordens de serviço na API.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) {
    return <p>Carregando ordens de serviço...</p>;
  }

  if (error) {
    return (
      <div>
        <p>Erro ao carregar ordens: {error}</p>
        <button type="button" onClick={loadOrders}>
          Tentar novamente
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div>
        <p>Nenhuma ordem de serviço encontrada.</p>
        <button type="button" onClick={loadOrders}>
          Atualizar
        </button>
      </div>
    );
  }

  return (
    <div>
      <div>
        <h2>Ordens de Serviço ({orders.length})</h2>
        <button type="button" onClick={loadOrders}>
          Atualizar lista
        </button>
      </div>

      <table border={1} cellPadding={8} cellSpacing={0} width="100%">
        <thead>
          <tr>
            <th>Protocolo</th>
            <th>Cliente</th>
            <th>Contato</th>
            <th>Problema</th>
            <th>Checklist</th>
            <th>Valor</th>
            <th>Entrada</th>
            <th>Previsão</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id ?? order.protocol}>
              <td>
                <strong>{order.protocol}</strong>
              </td>
              <td>{order.clientName}</td>
              <td>{order.contactNumber}</td>
              <td>
                <div>{order.problem}</div>
                {order.observations && (
                  <small>{order.observations}</small>
                )}
              </td>
              <td>{getChecklistSummary(order)}</td>
              <td>{formatCurrency(order.budgetAmount)}</td>
              <td>{order.deviceReceivedOn}</td>
              <td>{order.estimatedCompletionTime ?? '-'}</td>
              <td>{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}