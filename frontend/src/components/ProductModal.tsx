import React, { useState, useEffect } from 'react';
import { ProductRequestDTO, ProductResponseDTO } from '../types/product';
import { api } from '../api/client';
import { Icon } from './Icon';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductSaved: () => void;
  productToEdit?: ProductResponseDTO | null;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onProductSaved,
  productToEdit,
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [costPrice, setCostPrice] = useState<number | ''>('');
  const [salePrice, setSalePrice] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number | ''>(0);
  const [minimumStock, setMinimumStock] = useState<number | ''>(5);
  const [maximumStock, setMaximumStock] = useState<number | ''>(100);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isEditing = !!productToEdit;

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setSku(productToEdit.sku);
      setDescription(productToEdit.description || '');
      setCostPrice(productToEdit.costPrice);
      setSalePrice(productToEdit.salePrice);
      setQuantity(productToEdit.quantity);
      setMinimumStock(productToEdit.minimumStock);
      setMaximumStock(productToEdit.maximumStock);
      setActive(productToEdit.active);
    } else {
      setName('');
      setSku('');
      setDescription('');
      setCostPrice('');
      setSalePrice('');
      setQuantity(0);
      setMinimumStock(5);
      setMaximumStock(100);
      setActive(true);
    }
    setError(null);
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload: ProductRequestDTO = {
      name,
      sku,
      description,
      costPrice: Number(costPrice),
      salePrice: Number(salePrice),
      quantity: Number(quantity),
      minimumStock: Number(minimumStock),
      maximumStock: Number(maximumStock),
      active,
    };

    try {
      if (isEditing && productToEdit) {
        await api.put(`/v1/products/${productToEdit.id}`, payload);
      } else {
        await api.post('/v1/products', payload);
      }
      onProductSaved();
      onClose();
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError(isEditing ? 'Erro ao atualizar o produto.' : 'Erro ao cadastrar o produto.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Cálculo da Margem Bruta
  const numericCost = Number(costPrice) || 0;
  const numericSale = Number(salePrice) || 0;
  const profit = numericSale - numericCost;
  const marginPercent = numericSale > 0 ? ((profit / numericSale) * 100).toFixed(1) : '0';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEditing ? 'Editar Produto' : 'Cadastrar Novo Produto'}</h3>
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
          {/* Seção 1: Identificação */}
          <div className="form-section-title">1. Informações Básicas</div>
          <div className="form-row-grid">
            <div className="form-field col-span-full">
              <label>Nome do Produto *</label>
              <input
                type="text"
                placeholder="Ex: Teclado Mecânico Compacto"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>SKU (Código Único) *</label>
              <input
                type="text"
                placeholder="Ex: TEC-MEC-01"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
              />
            </div>

            <div className="form-field col-span-full">
              <label>Descrição</label>
              <textarea
                placeholder="Detalhes adicionais, marca ou especificações"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Seção 2: Precificação */}
          <div className="form-section-title">
            2. Precificação {numericSale > 0 && `(Margem estimada: ${marginPercent}%)`}
          </div>
          <div className="form-row-grid">
            <div className="form-field">
              <label>Preço de Custo (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />
            </div>

            <div className="form-field">
              <label>Preço de Venda (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />
            </div>
          </div>

          {/* Seção 3: Estoque */}
          <div className="form-section-title">3. Parâmetros de Estoque</div>
          <div className="form-row-grid">
            <div className="form-field">
              <label>Quantidade Atual *</label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />
            </div>

            <div className="form-field">
              <label>Estoque Mínimo (Alerta) *</label>
              <input
                type="number"
                min="0"
                value={minimumStock}
                onChange={(e) => setMinimumStock(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />
            </div>

            <div className="form-field col-span-full">
              <label>Estoque Máximo Recomendado *</label>
              <input
                type="number"
                min="1"
                value={maximumStock}
                onChange={(e) => setMaximumStock(e.target.value === '' ? '' : Number(e.target.value))}
                required
              />
            </div>

            <div className="form-field col-span-full">
              <label className="form-toggle-label">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                <span>Disponibilizar este produto para movimentação e vendas (Ativo)</span>
              </label>
            </div>
          </div>

          <div className="modal-footer" style={{ margin: '1.5rem -1.5rem -1.5rem -1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Cadastrar Produto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
