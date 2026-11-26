import React, { useState, useEffect } from 'react';
import { UserResponseDTO } from '../types/auth';
import { api } from '../api/client';
import { Navbar } from '../components/Navbar';
import { UserModal } from '../components/UserModal';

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
        setError('Acesso negado. Apenas administradores (ADMIN) podem gerenciar usuários.');
      } else {
        setError('Não foi possível carregar a lista de usuários.');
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
          <div>
            <h2>Gestão de Usuários</h2>
            <p>Controle de operadores e administradores do sistema</p>
          </div>
          <button onClick={handleOpenCreateModal} className="btn-primary">
            + Novo Usuário
          </button>
        </div>

        <div className="table-controls">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Buscar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <span className="items-count">
            {filteredUsers.length} {filteredUsers.length === 1 ? 'usuário encontrado' : 'usuários encontrados'}
          </span>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="table-container">
          {loading ? (
            <div className="loading-state">Carregando usuários...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-state">
              <p>Nenhum usuário encontrado.</p>
              <button onClick={handleOpenCreateModal} className="btn-secondary">
                Cadastrar usuário
              </button>
            </div>
          ) : (
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Perfil</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="sku-cell">#{u.id}</td>
                    <td>
                      <div className="product-title">{u.name}</div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`status-tag ${u.role === 'ADMIN' ? 'success' : 'neutral'}`}>
                        {u.role || 'USER'}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          onClick={() => handleOpenEditModal(u)}
                          className="btn-edit-outline"
                          title="Editar usuário"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(u.id, u.name)}
                          className="btn-danger-outline"
                          title="Excluir usuário"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
