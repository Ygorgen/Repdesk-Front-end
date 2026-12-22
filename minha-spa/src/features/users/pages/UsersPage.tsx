import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useAuth, type Role } from '../../auth';
import { usersApi } from '../api/usersApi';
import type { AuthUser } from '../../auth/model/auth.types';
import './UsersPage.css';

const USERS_QUERY_KEY = ['users'] as const;

const ROLE_OPTIONS: Array<{ value: Role; label: string }> = [
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'ATTENDANT', label: 'Balconista' },
  { value: 'TECHNICIAN', label: 'Técnico' },
];

interface UserFormState {
  name: string;
  email: string;
  password: string;
  role: Role;
}

function emptyForm(): UserFormState {
  return { name: '', email: '', password: '', role: 'ATTENDANT' };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ detail?: string; message?: string }>(error)) {
    return error.response?.data?.detail ?? error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function getRoleLabel(role: Role): string {
  return ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
}

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [form, setForm] = useState<UserFormState>(emptyForm);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: USERS_QUERY_KEY,
    queryFn: usersApi.list,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const request = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      };

      if (editingUser) {
        return usersApi.update(editingUser.id, {
          ...request,
          ...(form.password ? { password: form.password } : {}),
        });
      }

      return usersApi.create({ ...request, password: form.password });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      setNotice(editingUser ? 'Usuário atualizado.' : 'Usuário criado.');
      resetForm();
    },
    onError: (error: unknown) => {
      setFormError(getErrorMessage(error, 'Não foi possível salvar o usuário.'));
    },
  });

  const activationMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      usersApi.setEnabled(id, enabled),
    onSuccess: async (_user, variables) => {
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      setNotice(variables.enabled ? 'Usuário ativado.' : 'Usuário desativado.');
    },
    onError: (error: unknown, variables) => {
      const action = variables.enabled ? 'ativar' : 'desativar';
      setActionError(getErrorMessage(error, `Não foi possível ${action} o usuário.`));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      setNotice('Usuário excluído permanentemente.');
    },
    onError: (error: unknown) => {
      setActionError(getErrorMessage(error, 'Não foi possível excluir o usuário.'));
    },
  });

  function resetForm() {
    setEditingUser(null);
    setForm(emptyForm());
    setFormError(null);
    saveMutation.reset();
  }

  function editUser(user: AuthUser) {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.roles[0] ?? 'ATTENDANT',
    });
    setFormError(null);
    setNotice(null);
    setActionError(null);
    saveMutation.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    setActionError(null);

    if (!form.name.trim() || !form.email.trim()) {
      setFormError('Preencha nome e e-mail.');
      return;
    }
    if (!editingUser && form.password.length < 8) {
      setFormError('A senha deve ter pelo menos 8 caracteres.');
      return;
    }
    if (form.password.length > 72) {
      setFormError('A senha pode ter no máximo 72 caracteres.');
      return;
    }

    saveMutation.mutate();
  }

  function setUserEnabled(target: AuthUser, enabled: boolean) {
    if (!window.confirm(`${enabled ? 'Ativar' : 'Desativar'} a conta de ${target.name}?`)) {
      return;
    }
    setNotice(null);
    setActionError(null);
    activationMutation.mutate({ id: target.id, enabled });
  }

  function deleteUser(target: AuthUser) {
    if (target.id === currentUser?.id) return;
    const confirmed = window.confirm(
      `Excluir permanentemente a conta de ${target.name}? Essa ação não pode ser desfeita.`,
    );
    if (!confirmed) return;
    setNotice(null);
    setActionError(null);
    deleteMutation.mutate(target.id);
  }

  const users = usersQuery.data ?? [];

  return (
    <div className="rd-users-page">
      <header className="rd-users-header">
        <div>
          <h1 className="rd-page-title">Usuários</h1>
          <p className="rd-page-subtitle">
            Gerencie os acessos e papéis da equipe desta loja.
          </p>
        </div>
      </header>

      {notice && <p className="rd-users-notice" role="status">{notice}</p>}
      {actionError && <p className="rd-users-error" role="alert">{actionError}</p>}

      <div className="rd-users-layout">
        <section className="rd-users-panel">
          <div className="rd-users-panel-heading">
            <h2>{editingUser ? 'Editar usuário' : 'Adicionar usuário'}</h2>
            <p>
              {editingUser
                ? 'Deixe a senha em branco para mantê-la.'
                : 'A senha deve ter pelo menos 8 caracteres.'}
            </p>
          </div>

          {formError && <p className="rd-users-error" role="alert">{formError}</p>}
          {saveMutation.isError && !formError && (
            <p className="rd-users-error" role="alert">
              {getErrorMessage(saveMutation.error, 'Não foi possível salvar o usuário.')}
            </p>
          )}

          <form className="rd-users-form" onSubmit={handleSubmit}>
            <label>
              Nome
              <input
                type="text"
                maxLength={100}
                required
                value={form.name}
                onChange={(event) =>
                  setForm((value) => ({ ...value, name: event.target.value }))
                }
              />
            </label>

            <label>
              E-mail
              <input
                type="email"
                maxLength={254}
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) =>
                  setForm((value) => ({ ...value, email: event.target.value }))
                }
              />
            </label>

            <label>
              {editingUser ? 'Nova senha (opcional)' : 'Senha'}
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required={!editingUser}
                value={form.password}
                onChange={(event) =>
                  setForm((value) => ({ ...value, password: event.target.value }))
                }
              />
            </label>

            <label>
              Papel
              <select
                value={form.role}
                disabled={editingUser?.id === currentUser?.id}
                onChange={(event) =>
                  setForm((value) => ({
                    ...value,
                    role: event.target.value as Role,
                  }))
                }
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="rd-users-form-actions">
              <button
                type="submit"
                className="rd-users-primary"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending
                  ? 'Salvando...'
                  : editingUser
                    ? 'Salvar alterações'
                    : 'Criar usuário'}
              </button>
              {editingUser && (
                <button type="button" className="rd-users-secondary" onClick={resetForm}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rd-users-panel">
          <div className="rd-users-panel-heading">
            <h2>Equipe</h2>
            <p>Contas vinculadas a este tenant.</p>
          </div>

          {usersQuery.isLoading && (
            <p className="rd-users-state" role="status">Carregando usuários...</p>
          )}
          {usersQuery.isError && (
            <p className="rd-users-error" role="alert">
              {getErrorMessage(usersQuery.error, 'Não foi possível carregar os usuários.')}
            </p>
          )}
          {!usersQuery.isLoading && !usersQuery.isError && users.length === 0 && (
            <p className="rd-users-state">Nenhum usuário encontrado.</p>
          )}

          {!usersQuery.isLoading && users.length > 0 && (
            <div className="rd-users-table-wrap">
              <table className="rd-users-table">
                <thead>
                  <tr>
                    <th scope="col">Usuário</th>
                    <th scope="col">Papel</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <span>{item.email}</span>
                      </td>
                      <td>{getRoleLabel(item.roles[0] ?? 'ATTENDANT')}</td>
                      <td>
                        <span
                          className={`rd-users-status ${
                            item.enabled ? 'is-active' : 'is-disabled'
                          }`}
                        >
                          {item.enabled ? 'Ativo' : 'Desativado'}
                        </span>
                      </td>
                      <td>
                        <div className="rd-users-row-actions">
                          <button
                            type="button"
                            className="rd-users-secondary"
                            onClick={() => editUser(item)}
                          >
                            Editar
                          </button>
                          {item.enabled ? (
                            <button
                              type="button"
                              className="rd-users-secondary"
                              disabled={
                                item.id === currentUser?.id ||
                                activationMutation.isPending ||
                                deleteMutation.isPending
                              }
                              onClick={() => setUserEnabled(item, false)}
                            >
                              Desativar
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="rd-users-secondary"
                              disabled={
                                activationMutation.isPending ||
                                deleteMutation.isPending
                              }
                              onClick={() => setUserEnabled(item, true)}
                            >
                              Ativar
                            </button>
                          )}
                          <button
                            type="button"
                            className="rd-users-danger"
                            disabled={
                              item.id === currentUser?.id ||
                              activationMutation.isPending ||
                              deleteMutation.isPending
                            }
                            onClick={() => deleteUser(item)}
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>
      </div>
    </div>
  );
}
