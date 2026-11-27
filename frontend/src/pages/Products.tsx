import React, { useState, useEffect } from 'react';
import { ProductResponseDTO } from '../types/product';
import { api } from '../api/client';
import { Navbar } from '../components/Navbar';
import { ProductModal } from '../components/ProductModal';
import { FileImportModal } from '../components/FileImportModal';
import { Icon } from '../components/Icon';

type FilterStatus = 'all' | 'low' | 'out' | 'active' | 'inactive';

export const Products: React.FC = () => {
  const [products, setProducts] = useState<ProductResponseDTO[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductResponseDTO | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportingXlsx, setExportingXlsx] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ProductResponseDTO[]>('/v1/products');
      setProducts(response.data);
    } catch (err: any) {
      setError('Não foi possível carregar os produtos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: ProductResponseDTO) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number, name: string) => {
    const confirm = window.confirm(`Tem certeza que deseja excluir o produto "${name}"?`);
    if (!confirm) return;

    try {
      await api.delete(`/v1/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert('Erro ao excluir o produto.');
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      const response = await api.get('/v1/products/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'produtos.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Erro ao exportar produtos para CSV.');
    } finally {
      setExportingCsv(false);
    }
  };

  const handleExportXlsx = async () => {
    setExportingXlsx(true);
    try {
      const response = await api.get('/v1/products/export/xlsx', { responseType: 'blob' });
      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        })
      );
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'produtos.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Erro ao exportar produtos para Excel.');
    } finally {
      setExportingXlsx(false);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const filteredProducts = products.filter((p) => {
    // Filtro por texto
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    // Filtro por status
    if (statusFilter === 'low') return p.quantity <= p.minimumStock && p.quantity > 0;
    if (statusFilter === 'out') return p.quantity === 0;
    if (statusFilter === 'active') return p.active;
    if (statusFilter === 'inactive') return !p.active;

    return true;
  });

  return (
    <div className="dashboard-layout">
      <Navbar />

      <main className="dashboard-content">
        <div className="page-header">
          <div className="page-header-text">
            <h2>Inventário de Produtos</h2>
            <p>Gerencie especificações, custos, preços de venda e níveis de estoque</p>
          </div>
          <div className="header-actions">
            <button onClick={() => setIsImportModalOpen(true)} className="btn btn-secondary" title="Importar arquivo CSV ou Excel">
              <Icon name="upload" size={15} />
              <span>Importar</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="btn btn-secondary"
              disabled={exportingCsv || products.length === 0}
              title="Baixar lista em CSV"
            >
              <Icon name="file-text" size={15} />
              <span>{exportingCsv ? 'Exportando...' : 'CSV'}</span>
            </button>
            <button
              onClick={handleExportXlsx}
              className="btn btn-secondary"
              disabled={exportingXlsx || products.length === 0}
              title="Baixar lista em Excel"
            >
              <Icon name="file-spreadsheet" size={15} />
              <span>{exportingXlsx ? 'Exportando...' : 'Excel'}</span>
            </button>
            <button onClick={handleOpenCreateModal} className="btn btn-primary">
              <Icon name="plus" size={16} />
              <span>Novo Produto</span>
            </button>
          </div>
        </div>

        {/* Barra de Filtros e Busca */}
        <div className="table-controls">
          <div className="search-input-wrapper">
            <Icon name="search" size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Buscar por nome ou SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-pills-group">
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              Todos ({products.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'low' ? 'active' : ''}`}
              onClick={() => setStatusFilter('low')}
            >
              Estoque Baixo
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'out' ? 'active' : ''}`}
              onClick={() => setStatusFilter('out')}
            >
              Esgotados
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'active' ? 'active' : ''}`}
              onClick={() => setStatusFilter('active')}
            >
              Ativos
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'inactive' ? 'active' : ''}`}
              onClick={() => setStatusFilter('inactive')}
            >
              Inativos
            </button>
          </div>
        </div>

        {error && (
          <div className="feedback-banner error">
            <Icon name="alert-triangle" size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Tabela de Produtos */}
        <div className="table-card">
          {loading ? (
            <div className="empty-catalog-state">
              <p>Carregando inventário...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-catalog-state">
              <div className="empty-catalog-icon">
                <Icon name="package" size={24} />
              </div>
              <p>
                <strong>Nenhum produto encontrado</strong>
              </p>
              <span style={{ fontSize: '0.85rem' }}>
                {searchTerm || statusFilter !== 'all'
                  ? 'Tente ajustar os filtros ou o termo de busca pesquisado.'
                  : 'Comece adicionando seu primeiro produto ao catálogo.'}
              </span>
              <div className="empty-catalog-actions">
                <button onClick={handleOpenCreateModal} className="btn btn-primary">
                  <Icon name="plus" size={15} />
                  <span>Cadastrar Produto</span>
                </button>
                <button onClick={() => setIsImportModalOpen(true)} className="btn btn-secondary">
                  <Icon name="upload" size={15} />
                  <span>Importar Planilha</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Produto</th>
                    <th className="num-col">Preço Custo</th>
                    <th className="num-col">Preço Venda</th>
                    <th className="num-col">Estoque</th>
                    <th style={{ textAlign: 'center' }}>Status</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const isOutOfStock = p.quantity === 0;
                    const isLowStock = p.quantity <= p.minimumStock;

                    return (
                      <tr key={p.id} className={!p.active ? 'row-inactive' : ''}>
                        <td>
                          <span className="cell-sku">{p.sku}</span>
                        </td>
                        <td>
                          <div className="cell-product-name">{p.name}</div>
                          {p.description && <div className="cell-product-desc">{p.description}</div>}
                        </td>
                        <td className="num-col">{formatCurrency(p.costPrice)}</td>
                        <td className="num-col cell-price">{formatCurrency(p.salePrice)}</td>
                        <td className="num-col">
                          <span className="cell-stock-count">{p.quantity}</span>
                          <span className="cell-stock-limits"> (Mín: {p.minimumStock} / Máx: {p.maximumStock})</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {!p.active ? (
                            <span className="status-badge neutral">Inativo</span>
                          ) : isOutOfStock ? (
                            <span className="status-badge danger">Esgotado</span>
                          ) : isLowStock ? (
                            <span className="status-badge warning">Estoque Baixo</span>
                          ) : (
                            <span className="status-badge success">Normal</span>
                          )}
                        </td>
                        <td>
                          <div className="actions-cluster">
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              className="btn-icon-only"
                              title="Editar produto"
                            >
                              <Icon name="edit" size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id, p.name)}
                              className="btn-icon-only danger"
                              title="Excluir produto"
                            >
                              <Icon name="trash" size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProductSaved={fetchProducts}
        productToEdit={editingProduct}
      />

      <FileImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={fetchProducts}
      />
    </div>
  );
};
