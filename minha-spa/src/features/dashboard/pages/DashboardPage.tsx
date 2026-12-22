import { Link } from 'react-router-dom';
import { useServiceOrders } from '../../service-orders/hooks/useServiceOrders';
import type { ServiceOrderStatus } from '../../service-orders/model/serviceOrder.types';
import './DashboardPage.css';

const STATUS_LABEL: Partial<Record<ServiceOrderStatus, string>> = {
  RECEIVED: 'Recebido',
  ANALYSIS: 'Em análise',
  WAITING_APPROVAL: 'Aguard. aprovação',
  WAITING_PARTS: 'Aguard. peças',
  IN_REPAIR: 'Em reparo',
  READY: 'Pronto',
  DELIVERED: 'Concluído',
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function DashboardPage() {
  const { data, isLoading, isError } = useServiceOrders({
    page: 0,
    size: 20,
    sort: 'id,desc',
  });

  const orders = data?.content ?? [];
  const receivedCount = orders.filter((o) => o.status === 'RECEIVED').length;
  const inProgressCount = orders.filter((o) =>
    ['ANALYSIS', 'WAITING_APPROVAL', 'WAITING_PARTS', 'IN_REPAIR'].includes(o.status),
  ).length;
  const completedCount = orders.filter((o) =>
    ['READY', 'DELIVERED'].includes(o.status),
  ).length;

  const billedTotal = orders.reduce((acc, o) => acc + (o.budgetAmount ?? 0), 0);
  const costsTotal = 0;
  const profitTotal = billedTotal - costsTotal;

  const recentOrders = orders.slice(0, 5);
  const todayLabel = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="rd-page">
      <div className="rd-page-header">
        <div>
          <h1 className="rd-page-title">Dashboard</h1>
          <p className="rd-page-subtitle">Visão geral da sua assistência técnica</p>
          <p className="rd-page-date">{todayLabel}</p>
        </div>
      </div>

      <section className="rd-kpi-grid">
        <div className="rd-card">
          <div className="rd-kpi-top">
            <span aria-hidden="true">📋</span>
            <span>HOJE</span>
          </div>
          <div className="rd-kpi-value">
            {isLoading ? '—' : String(receivedCount).padStart(2, '0')}
          </div>
          <p className="rd-kpi-label">Ordens recebidas</p>
        </div>

        <div className="rd-card">
          <div className="rd-kpi-top">
            <span aria-hidden="true">⏱️</span>
            <span>ATUAL</span>
          </div>
          <div className="rd-kpi-value">
            {isLoading ? '—' : String(inProgressCount).padStart(2, '0')}
          </div>
          <p className="rd-kpi-label">Em andamento</p>
        </div>

        <div className="rd-card">
          <div className="rd-kpi-top">
            <span aria-hidden="true">✅</span>
            <span>HOJE</span>
          </div>
          <div className="rd-kpi-value">
            {isLoading ? '—' : String(completedCount).padStart(2, '0')}
          </div>
          <p className="rd-kpi-label">Concluídas</p>
        </div>

        <div className="rd-card">
          <div className="rd-kpi-top">
            <span aria-hidden="true">💼</span>
            <span>MÊS</span>
          </div>
          <div className="rd-kpi-value">
            {isLoading ? '—' : formatCurrency(profitTotal)}
          </div>
          <p className="rd-kpi-label">Lucro acumulado</p>
        </div>
      </section>

      <section className="rd-card">
        <div className="rd-section-head">
          <h2 className="rd-section-title">Ordens recentes</h2>
          <Link to="/service-orders" className="rd-link-accent">
            Ver todas →
          </Link>
        </div>

        {isError && (
          <p className="rd-order-meta">Não foi possível carregar as ordens recentes.</p>
        )}

        {!isError && recentOrders.length === 0 && !isLoading && (
          <p className="rd-order-meta">Nenhuma ordem registrada até o momento.</p>
        )}

        <div className="rd-order-list">
          {recentOrders.map((order) => (
            <div key={order.id ?? order.protocol} className="rd-order-row">
              <div>
                <p className="rd-order-client">{order.clientName}</p>
                <p className="rd-order-meta">
                  {order.protocol} · {order.problem}
                </p>
              </div>
              <span className="rd-badge">
                {STATUS_LABEL[order.status] ?? order.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rd-card">
        <div className="rd-section-head">
          <div>
            <h2 className="rd-section-title">Resumo financeiro</h2>
            <p className="rd-page-date">{todayLabel}</p>
          </div>
        </div>

        <div className="rd-finance-rows">
          <div className="rd-finance-row">
            <span>Total cobrado</span>
            <strong>{formatCurrency(billedTotal)}</strong>
          </div>
          <div className="rd-finance-row">
            <span>Custos</span>
            <strong>{formatCurrency(costsTotal)}</strong>
          </div>
          <div className="rd-finance-total">
            <span>Lucro</span>
            <span className="rd-finance-profit">{formatCurrency(profitTotal)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}