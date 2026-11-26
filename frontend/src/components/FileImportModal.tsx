import React, { useState, useRef } from 'react';
import { api } from '../api/client';

interface FileImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export const FileImportModal: React.FC<FileImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importType, setImportType] = useState<'csv' | 'xlsx'>('csv');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setError(null);

      // Detecta automaticamente o tipo pelo nome da extensão
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setImportType('xlsx');
      } else if (file.name.endsWith('.csv')) {
        setImportType('csv');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Por favor, selecione um arquivo.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const endpoint = importType === 'csv' ? '/v1/products/import/csv' : '/v1/products/import/xlsx';
      await api.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(`Arquivo ${importType.toUpperCase()} importado com sucesso!`);
      setTimeout(() => {
        onImportSuccess();
        onClose();
        setSelectedFile(null);
        setSuccess(null);
      }, 1200);
    } catch (err: any) {
      if (err.response && err.response.data && typeof err.response.data === 'string') {
        setError(err.response.data);
      } else {
        setError(`Falha ao importar o arquivo ${importType.toUpperCase()}. Verifique a estrutura e os dados.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Importar Produtos</h3>
          <button type="button" onClick={onClose} className="modal-close-btn">
            &times;
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Formato do Arquivo</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="importType"
                  value="csv"
                  checked={importType === 'csv'}
                  onChange={() => setImportType('csv')}
                />
                <span>CSV (.csv)</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="importType"
                  value="xlsx"
                  checked={importType === 'xlsx'}
                  onChange={() => setImportType('xlsx')}
                />
                <span>Excel (.xlsx)</span>
              </label>
            </div>
          </div>

          <div className="file-drop-area">
            <input
              ref={fileInputRef}
              type="file"
              accept={importType === 'csv' ? '.csv' : '.xlsx, .xls'}
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="file-upload"
            />
            <label htmlFor="file-upload" className="file-upload-label">
              <span className="file-upload-icon">📁</span>
              {selectedFile ? (
                <div className="file-info">
                  <strong>{selectedFile.name}</strong>
                  <span>({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                </div>
              ) : (
                <div>
                  <strong>Clique para selecionar um arquivo</strong>
                  <p>Formatos suportados: {importType === 'csv' ? 'CSV separado por ponto e vírgula (;)' : 'Planilha Excel XLSX'}</p>
                </div>
              )}
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={loading || !selectedFile}>
              {loading ? 'Importando...' : 'Iniciar Importação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
