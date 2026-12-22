import { useState, type FormEvent } from 'react';
import { useAuth } from '../../auth';
import {
  useDeleteServiceOrder,
  useServiceOrders,
  useServiceOrdersByStatus,
  useUpdateServiceOrderStatus,
} from '../hooks/useServiceOrders';
import { serviceOrdersApi } from '../api/serviceOrdersApi';
import { SERVICE_ORDER_STATUS_OPTIONS } from '../model/serviceOrder.constants';
import { CreateServiceOrderModal } from '../ui/CreateServiceOrderModal';
import { EditServiceOrderModal } from '../ui/EditServiceOrderModal';
import { ServiceOrderCard } from '../ui/ServiceOrderCard';
import type { ServiceOrder, ServiceOrderStatus } from '../model/serviceOrder.types';
import './ServiceOrdersPage.css';

const PAGE_SIZE = 10;

export function ServiceOrdersPage() {
  const { hasRole } = useAuth();
  const canManageOrders = hasRole('ADMIN') || hasRole('ATTENDANT');
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<ServiceOrderStatus | 'ALL'>('ALL');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');

  const listQuery = useServiceOrders({
    page,
    size: PAGE_SIZE,
    direction,
  }, statusFilter === 'ALL');

  const statusQuery = useServiceOrdersByStatus(
    statusFilter === 'ALL'
      ? null
      : {
          status: statusFilter,
          page,
          size: PAGE_SIZE,
          direction,
        },
  );

  const { data, isLoading, isError, error, refetch } =
    statusFilter === 'ALL' ? listQuery : statusQuery;

  const updateStatusMutation = useUpdateServiceOrderStatus();
  const deleteMutation = useDeleteServiceOrder();

  const orders = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  const [protocolSearch, setProtocolSearch] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<ServiceOrder | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createdNotice, setCreatedNotice] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<ServiceOrder | null>(null);

  const handleRetryFetch = () => {
    setProtocolSearch('');
    setSearchedOrder(null);
    setSearchError(null);
    if (page !== 0) {
      setPage(0);
    } else {
      refetch();
    }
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

  const syncSearchedOrder = (updatedOrder: ServiceOrder) => {
    setSearchedOrder((current) => {
      if (!current) return null;
      const sameOrder =
        (current.id != null &&
          updatedOrder.id != null &&
          current.id === updatedOrder.id) ||
        current.protocol === updatedOrder.protocol;
      return sameOrder ? updatedOrder : current;
    });
  };

  const handleStatusChange = (
    order: ServiceOrder,
    nextStatus: ServiceOrderStatus,
  ) => {
    setMutationError(null);
    updateStatusMutation.mutate(
      { status: nextStatus, order },
      {
        onSuccess: syncSearchedOrder,
        onError: (error: unknown) => {
          setMutationError(
            error instanceof Error
              ? error.message
              : 'Não foi possível atualizar o status.',
          );
        },
      },
    );
  };

  const handleDelete = (protocol: string) => {
    setMutationError(null);
    deleteMutation.mutate(protocol, {
      onSuccess: () => {
        setSearchedOrder((current) =>
          current?.protocol === protocol ? null : current,
        );
      },
      onError: (error: unknown) => {
        setMutationError(
          error instanceof Error
            ? error.message
            : 'Não foi possível excluir a ordem de serviço.',
        );
      },
    });
  };

  const cardsToRender = searchedOrder ? [searchedOrder] : orders;

  return (
    <div className="rd-os-page">
      <div className="rd-os-header">
        <div>
          <h1 className="rd-os-title">Ordens de Serviço</h1>
          <p className="rd-os-subtitle">
            Gestão operacional, busca por protocolo, filtro por status e edição
          </p>
        </div>

        {canManageOrders && (
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="rd-os-btn rd-os-btn-primary"
          >
            + Nova OS
          </button>
        )}
      </div>

      {createdNotice && (
        <div className="rd-os-empty" role="status">
          {createdNotice}
        </div>
      )}
      {mutationError && (
        <div className="rd-os-error" role="alert">
          {mutationError}
        </div>
      )}

      <form onSubmit={handleSearchByProtocol} className="rd-os-search">
        <input
          type="text"
          placeholder="Buscar por protocolo (ex.: OS-11122026-FA2659B0)"
          value={protocolSearch}
          onChange={(e) => setProtocolSearch(e.target.value)}
          className="rd-os-input"
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setSearchedOrder(null);
            setSearchError(null);
            setStatusFilter(e.target.value as ServiceOrderStatus | 'ALL');
            setPage(0);
          }}
          className="rd-os-select"
          aria-label="Filtrar por status"
        >
          <option value="ALL">Todos os status</option>
          {SERVICE_ORDER_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {statusFilter !== 'ALL' && (
          <select
            value={direction}
            onChange={(e) => {
              setDirection(e.target.value as 'asc' | 'desc');
              setPage(0);
            }}
            className="rd-os-select"
            aria-label="Ordenação por data"
          >
            <option value="desc">Mais recentes</option>
            <option value="asc">Mais antigos</option>
          </select>
        )}

        <button type="submit" disabled={isSearching} className="rd-os-btn">
          {isSearching ? 'Buscando...' : 'Buscar protocolo'}
        </button>

        {(protocolSearch ||
          searchedOrder ||
          searchError ||
          statusFilter !== 'ALL') && (
          <button
            type="button"
            onClick={() => {
              setProtocolSearch('');
              setSearchedOrder(null);
              setSearchError(null);
              setCreatedNotice(null);
              setStatusFilter('ALL');
              setDirection('desc');
              setPage(0);
            }}
            className="rd-os-btn"
          >
            Limpar
          </button>
        )}
      </form>

      {searchError && <div className="rd-os-error">{searchError}</div>}
      {isLoading && (
        <div className="rd-os-empty">Carregando ordens de serviço...</div>
      )}

      {isError && (
        <div className="rd-os-error">
          <p style={{ margin: '0 0 10px' }}>
            Erro ao carregar ordens de serviço:{' '}
            {error instanceof Error ? error.message : 'Falha na requisição'}
          </p>
          <button
            type="button"
            onClick={handleRetryFetch}
            className="rd-os-btn"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!isLoading && !isError && cardsToRender.length === 0 && (
        <div className="rd-os-empty">Nenhuma ordem de serviço encontrada.</div>
      )}

      {!isLoading && !isError && cardsToRender.length > 0 && (
        <>
          <div className="rd-os-grid">
            {cardsToRender.map((order) => (
              <ServiceOrderCard
                key={order.id ?? order.protocol}
                order={order}
                canManage={canManageOrders}
                statusOptions={SERVICE_ORDER_STATUS_OPTIONS}
                isUpdatingStatus={updateStatusMutation.isPending}
                isDeleting={deleteMutation.isPending}
                onStatusChange={handleStatusChange}
                onEdit={setEditingOrder}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {!searchedOrder && (
            <div className="rd-os-pagination">
              <span>
                Total: {totalElements} • Página {totalPages === 0 ? 0 : page + 1}{' '}
                de {totalPages}
              </span>
              <div className="rd-os-pagination-actions">
                <button
                  type="button"
                  disabled={page <= 0 || isLoading}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rd-os-btn"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={data?.last || page + 1 >= totalPages || isLoading}
                  onClick={() => setPage((p) => p + 1)}
                  className="rd-os-btn"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <CreateServiceOrderModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(order: ServiceOrder | undefined) => {
          setPage(0);
          setSearchedOrder(null);
          setSearchError(null);
          setProtocolSearch('');
          setCreatedNotice(
            order?.protocol
              ? `OS criada com sucesso: ${order.protocol}`
              : 'Ordem de serviço criada com sucesso.',
          );
        }}
      />

      <EditServiceOrderModal
        order={editingOrder}
        statusOptions={SERVICE_ORDER_STATUS_OPTIONS}
        onClose={() => setEditingOrder(null)}
        onSaved={syncSearchedOrder}
      />
    </div>
  );
}