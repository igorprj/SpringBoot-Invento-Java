import React, { useState, useEffect } from 'react';
import { UserResponseDTO, UserRequestDTO } from '../types/auth';
import { api } from '../api/client';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserSaved: () => void;
  userToEdit?: UserResponseDTO | null;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onUserSaved,
  userToEdit,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isEditing = !!userToEdit;

  useEffect(() => {
    if (userToEdit) {
      setName(userToEdit.name);
      setEmail(userToEdit.email);
      setPassword(''); // Deixar em branco na edição se não quiser alterar
    } else {
      setName('');
      setEmail('');
      setPassword('');
    }
    setError(null);
  }, [userToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload: UserRequestDTO = {
      name,
      email,
      password: password || '12345678', // Se edição sem nova senha, mantém ou atualiza
    };

    try {
      if (isEditing && userToEdit) {
        await api.put(`/v1/users/${userToEdit.id}`, payload);
      } else {
        await api.post('/v1/auth/register', payload);
      }
      onUserSaved();
      onClose();
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError(isEditing ? 'Erro ao atualizar usuário.' : 'Erro ao cadastrar usuário.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{isEditing ? 'Editar Usuário' : 'Novo Usuário'}</h3>
          <button type="button" onClick={onClose} className="modal-close-btn">
            &times;
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Nome Completo *</label>
            <input
              type="text"
              placeholder="Ex: Ana Souza"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>E-mail *</label>
            <input
              type="email"
              placeholder="ana@invento.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>
              {isEditing ? 'Nova Senha (deixe em branco para não alterar)' : 'Senha de Acesso *'}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!isEditing}
            />
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
