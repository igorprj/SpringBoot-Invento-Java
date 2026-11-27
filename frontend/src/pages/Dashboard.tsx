import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { ProductResponseDTO } from '../types/product';
import { Navbar } from '../components/Navbar';
import { Icon } from '../components/Icon';

export const Dashboard: React.FC = () => {
  const [products, setProducts] = useState<ProductResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await api.get<ProductResponseDTO[]>('/v1/products');
        setProducts(response.data);
      } catch (err) {
        console.error('Erro ao carregar dados do dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.quantity <= p.minimumStock);
  const activeProductsCount = products.filter((p) => p.active).length;
  const totalStockValue = products.reduce((acc, p) => acc + p.costPrice * p.quantity, 0);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="dashboard-layout">
      <Navbar />

      <main className="dashboard-content">
        <div className="page-header">
          <div className="page-header-text">
            <h2>Visão Geral do Estoque</h2>
            <p>Métricas consolidadas e monitoramento de reposição em tempo real</p>
          </div>
          <div className="header-actions">
            <Link to="/products" className="btn btn-primary">
              <Icon name="package" size={16} />
              <span>Gerenciar Catálogo</span>
            </Link>
          </div>
        </div>

        {/* Grade de KPIs */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-header">
              <span className="kpi-label">Total de Itens</span>
              <div className="kpi-icon-container">
                <Icon name="package" size={18} />
              </div>
            </div>
            <div className="kpi-body">
              <span className="kpi-value">{loading ? '—' : totalProducts}</span>
              <span className="kpi-caption">Produtos cadastrados na base</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-header">
              <span className="kpi-label">Valor em Depósito</span>
              <div className="kpi-icon-container success">
                <Icon name="trending-up" size={18} />
              </div>
            </div>
            <div className="kpi-body">
              <span className="kpi-value">{loading ? '—' : formatCurrency(totalStockValue)}</span>
              <span className="kpi-caption">Capital total imobilizado a preço de custo</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-header">
              <span className="kpi-label">Atenção / Reposição</span>
              <div className={`kpi-icon-container ${lowStockProducts.length > 0 ? 'warning' : 'success'}`}>
                <Icon name="alert-triangle" size={18} />
              </div>
            </div>
            <div className="kpi-body">
              <span className={`kpi-value ${lowStockProducts.length > 0 ? 'warning' : ''}`}>
                {loading ? '—' : lowStockProducts.length}
              </span>
              <span className="kpi-caption">Itens com estoque igual ou abaixo do mínimo</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-header">
              <span className="kpi-label">Itens Ativos</span>
              <div className="kpi-icon-container success">
                <Icon name="check-circle" size={18} />
              </div>
            </div>
            <div className="kpi-body">
              <span className="kpi-value">{loading ? '—' : `${activeProductsCount} / ${totalProducts}`}</span>
              <span className="kpi-caption">Disponíveis para venda no inventário</span>
            </div>
          </div>
        </div>

        {/* Seção Operacional: Atenção Imediata */}
        <div className="attention-section">
          <div className="attention-header">
            <div className="attention-header-title">
              <Icon name="alert-triangle" size={18} className="warning-icon" />
              <h3>Atenção Imediata: Estoque Crítico</h3>
            </div>
            <Link to="/products" className="btn btn-secondary">
              <span>Ver todos os produtos</span>
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="attention-empty-state">
              <p>Carregando dados de estoque...</p>
            </div>
          ) : lowStockProducts.length === 0 ? (
            <div className="attention-empty-state">
              <Icon name="check-circle" size={32} />
              <p>
                <strong>Tudo sob controle!</strong> Não há produtos com estoque crítico no momento.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Produto</th>
                    <th className="num-col">Estoque Atual</th>
                    <th className="num-col">Estoque Mínimo</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.slice(0, 5).map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="cell-sku">{p.sku}</span>
                      </td>
                      <td>
                        <div className="cell-product-name">{p.name}</div>
                      </td>
                      <td className="num-col">
                        <strong className={p.quantity === 0 ? 'text-danger' : 'text-warning'}>
                          {p.quantity}
                        </strong>
                      </td>
                      <td className="num-col">{p.minimumStock}</td>
                      <td>
                        {p.quantity === 0 ? (
                          <span className="status-badge danger">Esgotado</span>
                        ) : (
                          <span className="status-badge warning">Estoque Baixo</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to="/products" className="btn btn-secondary" style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}>
                          Repor
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
