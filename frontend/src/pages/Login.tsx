import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from '../components/Icon';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        setError('E-mail ou senha inválidos. Verifique suas credenciais.');
      } else {
        setError('Não foi possível conectar ao servidor. Certifique-se de que a API está em execução.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-panel">
        <div className="auth-brand-header">
          <div className="auth-brand-logo">
            <Icon name="package" size={24} />
          </div>
          <h2>Invento</h2>
          <p>Acesse sua conta para gerenciar o estoque</p>
        </div>

        {error && (
          <div className="feedback-banner error">
            <Icon name="alert-triangle" size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form-body">
          <div className="form-field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              placeholder="seu.email@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? 'Validando acesso...' : 'Entrar no Sistema'}
          </button>
        </form>

        <div className="auth-footer-prompt">
          <p>
            Não tem uma conta cadastrada? <Link to="/register">Criar nova conta</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
