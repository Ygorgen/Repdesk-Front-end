import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { http } from '../../../shared/api/http';
import { SERVICE_ORDERS_QUERY_KEY } from '../hooks/useServiceOrders';
import { SERVICE_ORDER_STATUS_OPTIONS } from '../model/serviceOrder.constants';
import type { ServiceOrder, ServiceOrderStatus } from '../model/serviceOrder.types';

interface OrderFormState {
  clientName: string;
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

function createEmptyForm(): OrderFormState {
  return {
    clientName: '',
    contactNumber: '',
    problem: '',
    observations: '',
    estimatedCompletionTime: '',
    budgetAmount: '0',
    status: 'RECEIVED',
    turnsOn: true,
    screenWorking: true,
    touchWorking: true,
    chargingWorking: true,
    physicalDamage: false,
    wetDevice: false,
  };
}

export interface CreateServiceOrderModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (order?: ServiceOrder) => void;
}

export function CreateServiceOrderModal({
  open,
  onClose,
  onCreated,
}: CreateServiceOrderModalProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<OrderFormState>(createEmptyForm);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    if (isSubmitting) return;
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

    const payload = {
      clientName: form.clientName.trim(),
      contactNumber: form.contactNumber.trim(),
      problem: form.problem.trim(),
      ...(trimmedObservations ? { observations: trimmedObservations } : {}),
      ...(trimmedEta ? { estimatedCompletionTime: trimmedEta } : {}),
      budgetAmount: normalizedAmount,
      status: form.status,
      turnsOn: form.turnsOn,
      screenWorking: form.screenWorking,
      touchWorking: form.touchWorking,
      chargingWorking: form.chargingWorking,
      physicalDamage: form.physicalDamage,
      wetDevice: form.wetDevice,
    };

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await http.post<ServiceOrder>('/service-orders', payload);
      await queryClient.invalidateQueries({ queryKey: SERVICE_ORDERS_QUERY_KEY });

      setForm(createEmptyForm());
      onCreated?.(response.data);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar a ordem de serviço.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="rd-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-os-title"
      onClick={handleClose}
    >
      <form
        className="rd-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="rd-modal-header">
          <div>
            <h2 id="create-os-title" className="rd-modal-title">
              Nova Ordem de Serviço
            </h2>
            <p className="rd-os-client">
              Preencha os dados do cliente e o checklist inicial
            </p>
          </div>
          <button type="button" onClick={handleClose} className="rd-os-btn">
            Fechar
          </button>
        </div>

        {error && <div className="rd-os-error">{error}</div>}

        <div className="rd-modal-grid">
          <div>
            <label className="rd-os-label" htmlFor="create-client">
              Cliente
            </label>
            <input
              id="create-client"
              type="text"
              required
              value={form.clientName}
              onChange={(e) =>
                setForm((f) => ({ ...f, clientName: e.target.value }))
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="create-contact">
              Contato
            </label>
            <input
              id="create-contact"
              type="text"
              required
              value={form.contactNumber}
              onChange={(e) =>
                setForm((f) => ({ ...f, contactNumber: e.target.value }))
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="create-amount">
              Valor (R$)
            </label>
            <input
              id="create-amount"
              type="number"
              step="0.01"
              min="0"
              required
              value={form.budgetAmount}
              onChange={(e) =>
                setForm((f) => ({ ...f, budgetAmount: e.target.value }))
              }
              className="rd-os-input"
            />
          </div>

          <div>
            <label className="rd-os-label" htmlFor="create-eta">
              Previsão
            </label>
            <input
              id="create-eta"
              type="text"
              placeholder="Ex.: 24 horas"
              value={form.estimatedCompletionTime}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  estimatedCompletionTime: e.target.value,
                }))
              }
              className="rd-os-input"
            />
          </div>

          <div className="rd-modal-full">
            <label className="rd-os-label" htmlFor="create-status">
              Status inicial
            </label>
            <select
              id="create-status"
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  status: e.target.value as ServiceOrderStatus,
                }))
              }
              className="rd-os-select"
              style={{ width: '100%' }}
            >
              {SERVICE_ORDER_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="rd-modal-full">
            <label className="rd-os-label" htmlFor="create-problem">
              Problema
            </label>
            <input
              id="create-problem"
              type="text"
              required
              value={form.problem}
              onChange={(e) =>
                setForm((f) => ({ ...f, problem: e.target.value }))
              }
              className="rd-os-input"
            />
          </div>

          <div className="rd-modal-full">
            <label className="rd-os-label" htmlFor="create-obs">
              Observações
            </label>
            <textarea
              id="create-obs"
              value={form.observations}
              onChange={(e) =>
                setForm((f) => ({ ...f, observations: e.target.value }))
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
                setForm((f) => ({ ...f, turnsOn: e.target.checked }))
              }
            />
            Liga
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.screenWorking}
              onChange={(e) =>
                setForm((f) => ({ ...f, screenWorking: e.target.checked }))
              }
            />
            Imagem OK
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.touchWorking}
              onChange={(e) =>
                setForm((f) => ({ ...f, touchWorking: e.target.checked }))
              }
            />
            Touch OK
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.chargingWorking}
              onChange={(e) =>
                setForm((f) => ({ ...f, chargingWorking: e.target.checked }))
              }
            />
            Carrega OK
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.physicalDamage}
              onChange={(e) =>
                setForm((f) => ({ ...f, physicalDamage: e.target.checked }))
              }
            />
            Avaria física
          </label>
          <label className="rd-check-item">
            <input
              type="checkbox"
              checked={form.wetDevice}
              onChange={(e) =>
                setForm((f) => ({ ...f, wetDevice: e.target.checked }))
              }
            />
            Líquido
          </label>
        </div>

        <div className="rd-modal-footer">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rd-os-btn"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rd-os-btn rd-os-btn-primary"
          >
            {isSubmitting ? 'Criando...' : 'Criar OS'}
          </button>
        </div>
      </form>
    </div>
  );
}