import type { ServiceOrder, ServiceOrderStatus } from '../model/serviceOrder.types';
import type { StatusOption } from '../model/serviceOrder.constants';

interface ServiceOrderCardProps {
  order: ServiceOrder;
  canManage: boolean;
  statusOptions: StatusOption[];
  isUpdatingStatus: boolean;
  isDeleting: boolean;
  onStatusChange: (order: ServiceOrder, nextStatus: ServiceOrderStatus) => void;
  onEdit: (order: ServiceOrder) => void;
  onDelete: (protocol: string) => void;
}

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

export function ServiceOrderCard({
  order,
  canManage,
  statusOptions,
  isUpdatingStatus,
  isDeleting,
  onStatusChange,
  onEdit,
  onDelete,
}: ServiceOrderCardProps) {
  return (
    <article className="rd-os-card">
      <div className="rd-os-card-top">
        <div>
          <h2 className="rd-os-protocol">{order.protocol}</h2>
          <p className="rd-os-client">
            {order.clientName} • {order.contactNumber}
          </p>
          <p className="rd-os-client">{order.deviceModel ?? 'Modelo não informado'}</p>
        </div>
        <span className="rd-os-amount">{formatCurrency(order.budgetAmount)}</span>
      </div>

      <div className="rd-os-meta">
        <div>
          <span className="rd-os-label">Problema</span>
          <span className="rd-os-value">{order.problem}</span>
          {order.observations && <span className="rd-os-obs">{order.observations}</span>}
        </div>

        <div>
          <span className="rd-os-label">Checklist</span>
          <span className="rd-os-value">{getChecklistSummary(order)}</span>
        </div>

        <div>
          <span className="rd-os-label">Entrada</span>
          <span className="rd-os-value">{order.deviceReceivedOn}</span>
        </div>

        <div>
          <span className="rd-os-label">Previsão</span>
          <span className="rd-os-value">{order.estimatedCompletionTime ?? '-'}</span>
        </div>
      </div>

      <div className="rd-os-card-footer">
        <select
          value={order.status}
          disabled={isUpdatingStatus}
          onChange={(e) => onStatusChange(order, e.target.value as ServiceOrderStatus)}
          className="rd-os-select"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {canManage && (
          <div className="rd-os-actions">
            <button type="button" onClick={() => onEdit(order)} className="rd-os-edit">
              Editar
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(order.protocol)}
              className="rd-os-delete"
            >
              Excluir
            </button>
          </div>
        )}
      </div>
    </article>
  );
}