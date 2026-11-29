import { useEffect, useState } from 'react';
import { ALL_CATEGORIES } from '../utils/categories';
import QuantityScrubber from './QuantityScrubber';

function ItemDetailSheet({ item, onClose, onSave, onDelete }) {
  const [text, setText] = useState(item?.text || '');
  const [quantity, setQuantity] = useState(Number(item?.quantity) || 1);
  const [category, setCategory] = useState(item?.category || 'diger');
  const [note, setNote] = useState(item?.note || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) {
      setText(item.text || '');
      setQuantity(Number(item.quantity) || 1);
      setCategory(item.category || 'diger');
      setNote(item.note || '');
    }
  }, [item]);

  if (!item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    try {
      await onSave(item, {
        text: text.trim(),
        quantity,
        category,
        note: note.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="bottom-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Ürün detayları"
      >
        <div className="sheet-grabber" />
        <div className="sheet-header">
          <h2 className="sheet-title">Düzenle</h2>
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
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={200}
              placeholder="Ürün veya iş adı"
              required
            />
            <QuantityScrubber
              value={quantity}
              onChange={setQuantity}
              size="lg"
              ariaLabel="Miktar"
            />
          </div>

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

          <div className="mt-3">
            <label className="sheet-label" htmlFor="itemNoteInput">
              Kısa not (isteğe bağlı)
            </label>
            <input
              id="itemNoteInput"
              type="text"
              className="form-control nalsak-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              placeholder="Örn: olgun olsun, yarım yağlı..."
            />
          </div>

          <div className="sheet-footer-actions">
            <button
              type="button"
              className="btn btn-soft-danger"
              onClick={() => {
                onDelete(item);
                onClose();
              }}
            >
              <i className="bi bi-x-circle me-1"></i>
              Kaldır
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-grow-1"
              disabled={saving || !text.trim()}
            >
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ItemDetailSheet;
