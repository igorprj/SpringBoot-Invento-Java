import React, { useState, useEffect } from 'react';
import { UserResponseDTO } from '../types/auth';
import { api } from '../api/client';
import { Navbar } from '../components/Navbar';
import { UserModal } from '../components/UserModal';
import { Icon } from '../components/Icon';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<UserResponseDTO[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponseDTO | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<UserResponseDTO[]>('/v1/users');
      setUsers(response.data);
    } catch (err: any) {
      if (err.response && err.response.status === 403) {
        setError('Acesso restrito. Somente administradores (ADMIN) têm permissão para acessar esta área.');
      } else {
        setError('Não foi possível carregar a lista de operadores e usuários.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: UserResponseDTO) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number, name: string) => {
    const confirm = window.confirm(`Tem certeza que deseja excluir o usuário "${name}"?`);
    if (!confirm) return;

    try {
      await api.delete(`/v1/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err: any) {
      alert('Erro ao excluir o usuário.');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Navbar />

      <main className="dashboard-content">
        <div className="page-header">
          <div className="page-header-text">
            <h2>Gestão de Usuários</h2>
            <p>Controle de credenciais, permissões de acesso e operadores do sistema</p>
          </div>
          <div className="header-actions">
            <button onClick={handleOpenCreateModal} className="btn btn-primary">
              <Icon name="plus" size={16} />
              <span>Novo Usuário</span>
            </button>
          </div>
        </div>

        <div className="table-controls">
          <div className="search-input-wrapper">
            <Icon name="search" size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Buscar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {filteredUsers.length} {filteredUsers.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}
          </span>
        </div>

        {error && (
          <div className="feedback-banner error">
            <Icon name="alert-triangle" size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="table-card">
          {loading ? (
            <div className="empty-catalog-state">
              <p>Carregando usuários...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-catalog-state">
              <div className="empty-catalog-icon">
                <Icon name="users" size={24} />
              </div>
              <p>
                <strong>Nenhum usuário localizado</strong>
              </p>
              <div className="empty-catalog-actions">
                <button onClick={handleOpenCreateModal} className="btn btn-primary">
                  <Icon name="plus" size={15} />
                  <span>Cadastrar Usuário</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>ID</th>
                    <th>Nome do Usuário</th>
                    <th>E-mail</th>
                    <th style={{ textAlign: 'center' }}>Nível de Acesso</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <span className="cell-sku">#{u.id}</span>
                      </td>
                      <td>
                        <div className="cell-product-name">{u.name}</div>
                      </td>
                      <td>{u.email}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`status-badge ${u.role === 'ADMIN' ? 'success' : 'neutral'}`}>
                          <Icon name={u.role === 'ADMIN' ? 'shield' : 'users'} size={12} />
                          <span>{u.role || 'USER'}</span>
                        </span>
                      </td>
                      <td>
                        <div className="actions-cluster">
                          <button
                            onClick={() => handleOpenEditModal(u)}
                            className="btn-icon-only"
                            title="Editar credenciais"
                          >
                            <Icon name="edit" size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(u.id, u.name)}
                            className="btn-icon-only danger"
                            title="Excluir usuário"
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUserSaved={fetchUsers}
        userToEdit={editingUser}
      />
    </div>
  );
};
