import { useEffect, useState } from 'react';
import { ALL_CATEGORIES } from '../utils/categories';
import { formatIntervalHint, formatShortTime } from '../utils/analytics';
import QuantityScrubber from './QuantityScrubber';

function ProductDetailSheet({ product, onClose, onSave, onDelete }) {
  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(product?.category || 'diger');
  const [lastQuantity, setLastQuantity] = useState(Number(product?.lastQuantity) || 1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setCategory(product.category || 'diger');
      setLastQuantity(Number(product.lastQuantity) || 1);
    }
  }, [product]);

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave(product, {
        name: name.trim(),
        category,
        lastQuantity,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const intervalText = formatIntervalHint(product.avgIntervalDays);
  const lastBoughtText = product.lastPurchasedAt
    ? formatShortTime(product.lastPurchasedAt)
    : '';

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="bottom-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Ürün düzenle"
      >
        <div className="sheet-grabber" />
        <div className="sheet-header">
          <h2 className="sheet-title">Ürünü Düzenle</h2>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Kapat"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="sheet-body">
          <div className="sheet-row-inline">
            <input
              type="text"
              className="form-control nalsak-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={200}
              placeholder="Ürün adı"
              required
            />
            <QuantityScrubber
              value={lastQuantity}
              onChange={setLastQuantity}
              size="lg"
              ariaLabel="Varsayılan miktar"
            />
          </div>

          {!product.isStarter && (product.purchaseCount > 0 || lastBoughtText) && (
            <div className="product-stat-strip mt-3">
              {product.purchaseCount > 0 && (
                <span>
                  <i className="bi bi-bag-check me-1"></i>
                  {product.purchaseCount} kez alındı
                </span>
              )}
              {intervalText && <span>· {intervalText}</span>}
              {lastBoughtText && <span>· Son: {lastBoughtText}</span>}
            </div>
          )}

          <div className="mt-3">
            <label className="sheet-label">Kategori</label>
            <div className="category-chip-grid">
              {ALL_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`category-chip${active ? ' is-selected' : ''}`}
                    style={
                      active
                        ? {
                            borderColor: cat.color,
                            backgroundColor: cat.bg,
                            color: cat.color,
                          }
                        : undefined
                    }
                    onClick={() => setCategory(cat.id)}
                  >
                    <i className={`bi ${cat.icon}`}></i>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sheet-footer-actions">
            {!product.isStarter && (
              <button
                type="button"
                className="btn btn-soft-danger"
                onClick={() => {
                  onDelete(product);
                  onClose();
                }}
              >
                <i className="bi bi-x-circle me-1"></i>
                Kaldır
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary flex-grow-1"
              disabled={saving || !name.trim()}
            >
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProductDetailSheet;
