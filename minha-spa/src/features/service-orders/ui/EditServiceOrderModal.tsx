import { useEffect, useState, type FormEvent } from 'react';
import { useUpdateServiceOrder } from '../hooks/useServiceOrders';
import type { StatusOption } from '../model/serviceOrder.constants';
import type { ServiceOrder, ServiceOrderStatus } from '../model/serviceOrder.types';

export interface EditServiceOrderModalProps {
  order: ServiceOrder | null;
  statusOptions: StatusOption[];
  onClose: () => void;
  onSaved: (updatedOrder: ServiceOrder) => void;
}

interface EditFormState {
  clientName: string;
  deviceModel: string;
  contactNumber: string;
  problem: string;
  observations: string;
  estimatedCompletionTime: string;
  budgetAmount: string;
  status: ServiceOrderStatus;
  turnsOn: boolean;
  screenWorking: boolean;
  touchWorking: boolean;
  chargingWorking: boolean;
  physicalDamage: boolean;
  wetDevice: boolean;
}

function toEditForm(order: ServiceOrder): EditFormState {
  return {
    clientName: order.clientName ?? '',
    deviceModel: order.deviceModel ?? '',
    contactNumber: order.contactNumber ?? '',
    problem: order.problem ?? '',
    observations: order.observations ?? '',
    estimatedCompletionTime: order.estimatedCompletionTime ?? '',
    budgetAmount: String(order.budgetAmount ?? 0),
    status: order.status,
    turnsOn: Boolean(order.turnsOn),
    screenWorking: Boolean(order.screenWorking),
    touchWorking: Boolean(order.touchWorking),
    chargingWorking: Boolean(order.chargingWorking),
    physicalDamage: Boolean(order.physicalDamage),
    wetDevice: Boolean(order.wetDevice),
  };
}

export function EditServiceOrderModal({
  order,
  statusOptions,
  onClose,
  onSaved,
}: EditServiceOrderModalProps) {
  const updateMutation = useUpdateServiceOrder();
  const [form, setForm] = useState<EditFormState | null>(
    order ? toEditForm(order) : null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(order ? toEditForm(order) : null);
    setError(null);
  }, [order]);

  if (!order || !form) return null;

  const handleClose = () => {
    if (updateMutation.isPending) return;
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const normalizedAmount = Number(form.budgetAmount.replace(',', '.'));
    if (Number.isNaN(normalizedAmount) || normalizedAmount < 0) {
      setError('Informe um valor válido.');
      return;
    }

    const trimmedObservations = form.observations.trim();
    const trimmedEta = form.estimatedCompletionTime.trim();
    const trimmedDeviceModel = form.deviceModel.trim();

    if (!trimmedDeviceModel) {
      setError('Informe o modelo do aparelho.');
      return;
    }

    const payload: ServiceOrder = {
      ...order,
      clientName: form.clientName.trim(),
      deviceModel: trimmedDeviceModel,
      contactNumber: form.contactNumber.trim(),
      problem: form.problem.trim(),
      observations: trimmedObservations || null,
      estimatedCompletionTime: trimmedEta || null,
      budgetAmount: normalizedAmount,
      status: form.status,
      turnsOn: form.turnsOn,
      screenWorking: form.screenWorking,
      touchWorking: form.touchWorking,
      chargingWorking: form.chargingWorking,
      physicalDamage: form.physicalDamage,
      wetDevice: form.wetDevice,
    };

    setError(null);

    try {
      const updatedOrder = await updateMutation.mutateAsync(payload);

      onSaved(updatedOrder);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar as alterações.',
      );
    }
  };

  return (
    <div
      className="rd-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-os-title"
      onClick={handleClose}
    >
      <form
        className="rd-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="rd-modal-header">
          <div>
            <h2 id="edit-os-title" className="rd-modal-title">
              Editar OS
            </h2>
            <p className="rd-os-client">{order.protocol}</p>
          </div>
          <button type="button" onClick={handleClose} className="rd-os-btn">
            Fechar
          </button>
        </div>

        {error && <div className="rd-os-error">{error}</div>}

        <div className="rd-modal-grid">
          <div>
            <label className="rd-os-label" htmlFor="edit-client">
              Cliente
            </label>
            <input
              id="edit-client"
              type="text"
              required
              value={form.clientName}
              onChange={(e) =>
                setForm((f) => (f ? { ...f, clientName: e.target.value } : f))
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="edit-contact">
              Contato
            </label>
            <input
              id="edit-contact"
              type="text"
              required
              value={form.contactNumber}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, contactNumber: e.target.value } : f,
                )
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="edit-device-model">
              Modelo do aparelho
            </label>
            <input
              id="edit-device-model"
              type="text"
              maxLength={100}
              required
              value={form.deviceModel}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, deviceModel: e.target.value } : f,
                )
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="edit-amount">
              Valor (R$)
            </label>
            <input
              id="edit-amount"
              type="number"
              step="0.01"
              min="0"
              required
              value={form.budgetAmount}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, budgetAmount: e.target.value } : f,
                )
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="edit-eta">
              Previsão
            </label>
            <input
              id="edit-eta"
              type="text"
              value={form.estimatedCompletionTime}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, estimatedCompletionTime: e.target.value } : f,
                )
              }
              className="rd-os-input"
            />
          </div>

          <div className="rd-modal-full">
            <label className="rd-os-label" htmlFor="edit-status">
              Status
            </label>
            <select
              id="edit-status"
              value={form.status}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, status: e.target.value as ServiceOrderStatus } : f,
                )
              }
              className="rd-os-select"
              style={{ width: '100%' }}
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="rd-modal-full">
            <label className="rd-os-label" htmlFor="edit-problem">
              Problema
            </label>
            <input
              id="edit-problem"
              type="text"
              required
              value={form.problem}
              onChange={(e) =>
                setForm((f) => (f ? { ...f, problem: e.target.value } : f))
              }
              className="rd-os-input"
            />
          </div>

          <div className="rd-modal-full">
            <label className="rd-os-label" htmlFor="edit-obs">
              Observações
            </label>
            <textarea
              id="edit-obs"
              value={form.observations}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, observations: e.target.value } : f,
                )
              }
              className="rd-os-textarea"
            />
          </div>
        </div>

        <div className="rd-checklist-grid">
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.turnsOn}
              onChange={(e) =>
                setForm((f) => (f ? { ...f, turnsOn: e.target.checked } : f))
              }
            />
            Liga
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.screenWorking}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, screenWorking: e.target.checked } : f,
                )
              }
            />
            Imagem OK
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.touchWorking}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, touchWorking: e.target.checked } : f,
                )
              }
            />
            Touch OK
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.chargingWorking}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, chargingWorking: e.target.checked } : f,
                )
              }
            />
            Carrega OK
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.physicalDamage}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, physicalDamage: e.target.checked } : f,
                )
              }
            />
            Avaria física
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.wetDevice}
              onChange={(e) =>
                setForm((f) =>
                  f ? { ...f, wetDevice: e.target.checked } : f,
                )
              }
            />
            Líquido
          </label>
        </div>

        <div className="rd-modal-footer">
          <button
            type="button"
            onClick={handleClose}
            disabled={updateMutation.isPending}
            className="rd-os-btn"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="rd-os-btn rd-os-btn-primary"
          >
            {updateMutation.isPending ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}