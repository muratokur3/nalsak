import { useEffect, useState } from 'react';
import { DEFAULT_MARKET_ORDER, getCategoryById } from '../utils/categories';

function CategoryOrderSheet({ open, order, onClose, onSave }) {
  const [draft, setDraft] = useState(order);

  useEffect(() => {
    if (open) setDraft(order);
  }, [open, order]);

  if (!open) return null;

  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= draft.length) return;
    const next = [...draft];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setDraft(next);
  };

  const handleSave = async () => {
    await onSave(draft);
    onClose();
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="bottom-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Reyon sıralaması"
      >
        <div className="sheet-grabber" />
        <div className="sheet-header">
          <h2 className="sheet-title">Market Reyon Sırası</h2>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Kapat"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="sheet-body">
          <p className="text-muted small mb-3">
            Gittiğin marketin sırasına göre reyonları yukarı/aşağı taşıyabilirsin.
          </p>

          <div className="order-sheet-list">
            {draft.map((catId, index) => {
              const cat = getCategoryById(catId);
              return (
                <div key={catId} className="order-sheet-row">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="cat-icon-badge"
                      style={{ backgroundColor: cat.bg, color: cat.color }}
                    >
                      <i className={`bi ${cat.icon}`}></i>
                    </span>
                    <span className="fw-medium">{cat.label}</span>
                  </div>
                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="icon-circle-btn"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      aria-label={`${cat.label} yukarı taşı`}
                    >
                      <i className="bi bi-chevron-up"></i>
                    </button>
                    <button
                      type="button"
                      className="icon-circle-btn"
                      disabled={index === draft.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label={`${cat.label} aşağı taşı`}
                    >
                      <i className="bi bi-chevron-down"></i>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sheet-footer-actions">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setDraft(DEFAULT_MARKET_ORDER)}
            >
              Varsayılan
            </button>
            <button
              type="button"
              className="btn btn-primary flex-grow-1"
              onClick={handleSave}
            >
              Sırayı Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CategoryOrderSheet;
