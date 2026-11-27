import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from './Icon';

export const Navbar: React.FC = () => {
  const { userEmail, userRole, logout } = useAuth();
  const location = useLocation();

  const isAdmin = userRole === 'ADMIN';
  const initial = userEmail ? userEmail.charAt(0).toUpperCase() : 'U';

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon-wrapper">
            <Icon name="package" size={20} />
          </div>
          <h1>Invento</h1>
          <span className="brand-badge">SaaS</span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            <Icon name="layout-dashboard" size={16} />
            <span>Dashboard</span>
          </Link>
          <Link to="/products" className={`nav-link ${location.pathname === '/products' ? 'active' : ''}`}>
            <Icon name="package" size={16} />
            <span>Produtos</span>
          </Link>
          {isAdmin && (
            <Link to="/users" className={`nav-link ${location.pathname === '/users' ? 'active' : ''}`}>
              <Icon name="users" size={16} />
              <span>Usuários</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="navbar-user">
        <div className="user-profile-badge">
          <div className="user-avatar" title={userEmail || ''}>
            {initial}
          </div>
          <div className="user-info">
            <span className="user-email">{userEmail}</span>
            <span className="user-role-tag">{userRole || 'USER'}</span>
          </div>
        </div>

        <button onClick={logout} className="btn btn-secondary btn-icon-only" title="Sair do sistema">
          <Icon name="log-out" size={16} />
        </button>
      </div>
    </header>
  );
};
