import { useState, type FormEvent } from 'react';
import { useCreateServiceOrder } from '../hooks/useServiceOrders';
import type { CreateServiceOrderRequest, ServiceOrder } from '../model/serviceOrder.types';

interface OrderFormState {
  clientName: string;
  deviceModel: string;
  contactNumber: string;
  problem: string;
  observations: string;
  estimatedCompletionTime: string;
  budgetAmount: string;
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
    deviceModel: '',
    contactNumber: '',
    problem: '',
    observations: '',
    estimatedCompletionTime: '',
    budgetAmount: '0',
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
  const createMutation = useCreateServiceOrder();
  const [form, setForm] = useState<OrderFormState>(createEmptyForm);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleClose = () => {
    if (createMutation.isPending) return;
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

    const payload: CreateServiceOrderRequest = {
      clientName: form.clientName.trim(),
      deviceModel: trimmedDeviceModel,
      contactNumber: form.contactNumber.trim(),
      problem: form.problem.trim(),
      ...(trimmedObservations ? { observations: trimmedObservations } : {}),
      ...(trimmedEta ? { estimatedCompletionTime: trimmedEta } : {}),
      budgetAmount: normalizedAmount,
      turnsOn: form.turnsOn,
      screenWorking: form.screenWorking,
      touchWorking: form.touchWorking,
      chargingWorking: form.chargingWorking,
      physicalDamage: form.physicalDamage,
      wetDevice: form.wetDevice,
    };

    setError(null);

    try {
      const createdOrder = await createMutation.mutateAsync(payload);

      setForm(createEmptyForm());
      onCreated?.(createdOrder);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar a ordem de serviço.',
      );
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
            <label className="rd-os-label" htmlFor="create-device-model">
              Modelo do aparelho
            </label>
            <input
              id="create-device-model"
              type="text"
              maxLength={100}
              required
              value={form.deviceModel}
              onChange={(e) =>
                setForm((f) => ({ ...f, deviceModel: e.target.value }))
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
            disabled={createMutation.isPending}
            className="rd-os-btn"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rd-os-btn rd-os-btn-primary"
          >
            {createMutation.isPending ? 'Criando...' : 'Criar OS'}
          </button>
        </div>
      </form>
    </div>
  );
}