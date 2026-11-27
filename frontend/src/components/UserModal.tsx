import React, { useState, useEffect } from 'react';
import { UserResponseDTO, UserRequestDTO } from '../types/auth';
import { api } from '../api/client';
import { Icon } from './Icon';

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
      setPassword('');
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
      password: password || '12345678',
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
        setError(isEditing ? 'Erro ao atualizar dados do usuário.' : 'Erro ao cadastrar novo usuário.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEditing ? 'Editar Usuário' : 'Novo Usuário do Sistema'}</h3>
          <button type="button" onClick={onClose} className="modal-close-button" title="Fechar">
            <Icon name="x" size={18} />
          </button>
        </div>

        {error && (
          <div style={{ padding: '1rem 1.5rem 0 1.5rem' }}>
            <div className="feedback-banner error">
              <Icon name="alert-triangle" size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-field">
            <label>Nome Completo *</label>
            <input
              type="text"
              placeholder="Ex: Ana Clara Souza"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-field" style={{ marginTop: '1rem' }}>
            <label>E-mail Corporativo *</label>
            <input
              type="email"
              placeholder="ana.souza@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field" style={{ marginTop: '1rem' }}>
            <label>
              {isEditing ? 'Nova Senha (opcional, deixe em branco para manter)' : 'Senha de Acesso Inicial *'}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!isEditing}
            />
          </div>

          <div className="modal-footer" style={{ margin: '1.5rem -1.5rem -1.5rem -1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
