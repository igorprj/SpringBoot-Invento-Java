import React, { useState, useRef } from 'react';
import { api } from '../api/client';
import { Icon } from './Icon';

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

      setSuccess(`Arquivo ${importType.toUpperCase()} importado e processado com sucesso!`);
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
        setError(`Falha ao importar o arquivo ${importType.toUpperCase()}. Verifique se as colunas e formatos estão corretos.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Importar Catálogo de Produtos</h3>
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

        {success && (
          <div style={{ padding: '1rem 1.5rem 0 1.5rem' }}>
            <div className="feedback-banner success">
              <Icon name="check-circle" size={16} />
              <span>{success}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-field">
            <label>Tipo de Arquivo</label>
            <div className="filter-pills-group" style={{ width: 'fit-content', marginTop: '0.25rem' }}>
              <button
                type="button"
                className={`filter-pill ${importType === 'csv' ? 'active' : ''}`}
                onClick={() => setImportType('csv')}
              >
                CSV (.csv)
              </button>
              <button
                type="button"
                className={`filter-pill ${importType === 'xlsx' ? 'active' : ''}`}
                onClick={() => setImportType('xlsx')}
              >
                Excel (.xlsx)
              </button>
            </div>
          </div>

          <div
            className="dropzone-box"
            style={{ marginTop: '1.25rem' }}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={importType === 'csv' ? '.csv' : '.xlsx, .xls'}
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="file-upload"
            />
            <div className="dropzone-content">
              <div className="dropzone-icon">
                <Icon name={importType === 'csv' ? 'file-text' : 'file-spreadsheet'} size={24} />
              </div>
              <div className="dropzone-text">
                {selectedFile ? (
                  <div>
                    <strong>{selectedFile.name}</strong>
                    <p>{(selectedFile.size / 1024).toFixed(1)} KB pronto para envio</p>
                  </div>
                ) : (
                  <div>
                    <strong>Clique para selecionar a planilha</strong>
                    <p>
                      {importType === 'csv'
                        ? 'Arquivo de texto delimitado por ponto e vírgula (;)'
                        : 'Planilha formato Microsoft Excel (.xlsx)'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-footer" style={{ margin: '1.5rem -1.5rem -1.5rem -1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || !selectedFile}>
              {loading ? 'Processando dados...' : 'Confirmar Importação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
