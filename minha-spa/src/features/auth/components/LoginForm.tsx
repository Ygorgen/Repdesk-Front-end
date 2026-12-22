import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginForm.css';

export function LoginForm() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate('/', { replace: true });
    } catch (requestError: unknown) {
      const status = axios.isAxiosError(requestError)
        ? requestError.response?.status
        : undefined;
      setError(
        status === 401
          ? 'E-mail ou senha inválidos.'
          : 'Não foi possível conectar à API. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="rd-login-page">
        <p role="status">Validando sessão...</p>
      </main>
    );
  }

  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <main className="rd-login-page">
      <div className="rd-login-card">
        <section className="rd-login-showcase" aria-label="Sobre o RepDesk">
          <div className="rd-login-brand">
            <span className="rd-login-brand-mark" aria-hidden="true">
              RD
            </span>
            <span className="rd-login-brand-name">
              Rep<span>Desk</span>
            </span>
          </div>

          <div className="rd-login-showcase-copy">
            <span className="rd-login-kicker">
              <span aria-hidden="true" />
              Gestão para assistência técnica
            </span>
            <h1>
              Sua operação,
              <br />
              em boas mãos.
            </h1>
            <p>
              Organize ordens de serviço e acompanhe a rotina da sua assistência
              em um só lugar.
            </p>
          </div>

          <div className="rd-login-workflow" aria-hidden="true">
            <div className="rd-login-workflow-heading">
              <span className="rd-login-workflow-symbol">RD</span>
              <span>FLUXO DE ATENDIMENTO</span>
              <span className="rd-login-workflow-indicator" />
            </div>
            <div className="rd-login-workflow-step">
              <span className="rd-login-step-number">01</span>
              <span>Recebimento do aparelho</span>
              <span className="rd-login-step-check">✓</span>
            </div>
            <div className="rd-login-workflow-step">
              <span className="rd-login-step-number">02</span>
              <span>Análise e reparo</span>
              <span className="rd-login-step-check">✓</span>
            </div>
            <div className="rd-login-workflow-step">
              <span className="rd-login-step-number">03</span>
              <span>Pronto para retirada</span>
              <span className="rd-login-step-check">✓</span>
            </div>
          </div>

          <p className="rd-login-showcase-footer">
            Simples para você. Organizado para sua equipe.
          </p>
        </section>

        <section className="rd-login-form-panel">
          <form className="rd-login-form" onSubmit={handleSubmit}>
            <div className="rd-login-form-heading">
              <p className="rd-login-eyebrow">Acesso à plataforma</p>
              <h2>Boas-vindas</h2>
              <p>Entre com seus dados para continuar.</p>
            </div>

            {error && (
              <p className="rd-login-error" role="alert">
                {error}
              </p>
            )}

            <div className="rd-login-field">
              <label htmlFor="login-email">E-mail</label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com"
                required
              />
            </div>

            <div className="rd-login-field">
              <label htmlFor="login-password">Senha</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                required
              />
            </div>

            <button
              className="rd-login-submit"
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
            >
              <span>{submitting ? 'Entrando...' : 'Entrar'}</span>
              {!submitting && <span aria-hidden="true">→</span>}
            </button>

            <p className="rd-login-form-footer">
              RepDesk <span aria-hidden="true">·</span> Gestão da sua assistência
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}