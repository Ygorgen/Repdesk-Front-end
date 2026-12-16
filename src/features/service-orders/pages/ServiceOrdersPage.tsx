import { useState, type FormEvent } from 'react';
import {
  useDeleteServiceOrder,
  useServiceOrders,
  useUpdateServiceOrderStatus,
} from '../hooks/useServiceOrders';
import { serviceOrdersApi } from '../api/serviceOrdersApi';
import type { ServiceOrder, ServiceOrderStatus } from '../model/serviceOrder.types';

const STATUS_OPTIONS: { value: ServiceOrderStatus; label: string }[] = [
  { value: 'RECEIVED', label: 'Recebido' },
  { value: 'IN_ANALYSIS', label: 'Em análise' },
  { value: 'WAITING_APPROVAL', label: 'Aguardando aprovação' },
  { value: 'IN_REPAIR', label: 'Em reparo' },
  { value: 'READY', label: 'Pronto' },
  { value: 'DELIVERED', label: 'Entregue' },
  { value: 'CANCELLED', label: 'Cancelado' },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value ?? 0);
}

function getChecklistSummary(order: ServiceOrder): string {
  const issues: string[] = [];
  if (!order.turnsOn) issues.push('Não liga');
  if (!order.screenWorking) issues.push('Sem imagem');
  if (!order.touchWorking) issues.push('Touch falhando');
  if (!order.chargingWorking) issues.push('Não carrega');
  if (order.physicalDamage) issues.push('Avaria física');
  if (order.wetDevice) issues.push('Líquido');
  return issues.length > 0 ? issues.join(' • ') : 'Tudo OK';
}

export function ServiceOrdersPage() {
  const { data: orders = [], isLoading, isError, error, refetch } = useServiceOrders();
  const updateStatusMutation = useUpdateServiceOrderStatus();
  const deleteMutation = useDeleteServiceOrder();

  const [protocolSearch, setProtocolSearch] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<ServiceOrder | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleFetchAll = () => {
    setProtocolSearch('');
    setSearchedOrder(null);
    setSearchError(null);
    refetch();
  };

  const handleSearchByProtocol = async (e: FormEvent) => {
    e.preventDefault();
    const cleanProtocol = protocolSearch.trim();
    if (!cleanProtocol) {
      setSearchedOrder(null);
      setSearchError(null);
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    try {
      const found = await serviceOrdersApi.findByProtocol(cleanProtocol);
      setSearchedOrder(found);
    } catch {
      setSearchedOrder(null);
      setSearchError('Ordem de serviço não encontrada para esse protocolo.');
    } finally {
      setIsSearching(false);
    }
  };

  const rowsToRender = searchedOrder ? [searchedOrder] : orders;

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1>Ordens de Serviço</h1>
        <button type="button" onClick={handleFetchAll} disabled={isLoading}>
          {isLoading ? 'Atualizando...' : 'Buscar todas (GET)'}
        </button>
      </div>

      <form onSubmit={handleSearchByProtocol} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="Buscar por protocolo (ex.: OS-11122026-FA2659B0)"
          value={protocolSearch}
          onChange={(e) => setProtocolSearch(e.target.value)}
          style={{ flex: 1, padding: '8px' }}
        />
        <button type="submit" disabled={isSearching}>
          {isSearching ? 'Buscando...' : 'Buscar protocolo'}
        </button>
        {(protocolSearch || searchedOrder || searchError) && (
          <button
            type="button"
            onClick={() => {
              setProtocolSearch('');
              setSearchedOrder(null);
              setSearchError(null);
            }}
          >
            Limpar filtro
          </button>
        )}
      </form>

      {searchError && <p style={{ color: 'crimson' }}>{searchError}</p>}

      {isLoading && <p>Carregando ordens de serviço...</p>}

      {isError && (
        <div>
          <p>
            Erro ao carregar ordens de serviço:{' '}
            {error instanceof Error ? error.message : 'Falha na requisição'}
          </p>
          <button type="button" onClick={handleFetchAll}>
            Tentar novamente
          </button>
        </div>
      )}

      {!isLoading && !isError && rowsToRender.length === 0 && (
        <p>Nenhuma ordem de serviço encontrada.</p>
      )}

      {!isLoading && !isError && rowsToRender.length > 0 && (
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
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {rowsToRender.map((order) => (
              <tr key={order.id ?? order.protocol}>
                <td>
                  <strong>{order.protocol}</strong>
                </td>
                <td>{order.clientName}</td>
                <td>{order.contactNumber}</td>
                <td>
                  <div>{order.problem}</div>
                  {order.observations && <small>{order.observations}</small>}
                </td>
                <td>{getChecklistSummary(order)}</td>
                <td>{formatCurrency(order.budgetAmount)}</td>
                <td>{order.deviceReceivedOn}</td>
                <td>{order.estimatedCompletionTime ?? '-'}</td>
                <td>
                  <select
                    value={order.status}
                    disabled={updateStatusMutation.isPending}
                    onChange={(e) =>
                      updateStatusMutation.mutate({
                        id: order.id,
                        status: e.target.value as ServiceOrderStatus,
                        order,
                      })
                    }
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(order.protocol)}
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}