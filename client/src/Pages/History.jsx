import { useMemo, useRef, useState } from 'react';
import { useData } from '../context/DataContext';
import { getCategoryById, normalizeText } from '../utils/categories';
import {
  formatQuantity,
  formatShortTime,
  groupByTimeBucket,
} from '../utils/analytics';
import UndoToast from '../components/UndoToast';

function History() {
  const { purchases, addItem, deletePurchase, loading } = useData();
  const [filterMode, setFilterMode] = useState('all'); // all | market | task
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = (message) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ message });
    timerRef.current = setTimeout(() => setToast(null), 2400);
  };

  const groupedHistory = useMemo(() => {
    const q = normalizeText(search);
    const filtered = purchases.filter((entry) => {
      const isTask = entry.category === 'isler' || entry.type === 'task';
      if (filterMode === 'market' && isTask) return false;
      if (filterMode === 'task' && !isTask) return false;
      if (q && !normalizeText(entry.text).includes(q)) return false;
      return true;
    });

    return groupByTimeBucket(filtered, 'purchasedAt');
  }, [purchases, filterMode, search]);

  const handleReAdd = async (entry) => {
    try {
      await addItem(entry.text, {
        category: entry.category,
        quantity: Number(entry.quantity) || 1,
      });
      showToast(`"${entry.text}" listeye eklendi`);
    } catch (err) {
      console.error('History re-add failed:', err);
      showToast('Eklenemedi');
    }
  };

  return (
    <div className="page-container">
      <div className="page-head">
        <h1 className="page-title">Geçmiş</h1>
        <p className="page-subtitle">
          Satın alımlar ve tamamlanan işler zamana göre gruplanır.
        </p>
      </div>

      <div className="filter-bar mb-2">
        <div className="segmented-control" role="tablist" aria-label="Geçmiş filtresi">
          <button
            type="button"
            className={`segment-btn${filterMode === 'all' ? ' is-active' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            Tümü
          </button>
          <button
            type="button"
            className={`segment-btn${filterMode === 'market' ? ' is-active' : ''}`}
            onClick={() => setFilterMode('market')}
          >
            Market
          </button>
          <button
            type="button"
            className={`segment-btn${filterMode === 'task' ? ' is-active' : ''}`}
            onClick={() => setFilterMode('task')}
          >
            İşler
          </button>
        </div>
      </div>

      <div className="search-box-wrap">
        <i className="bi bi-search search-box-icon"></i>
        <input
          type="search"
          className="search-box-input"
          placeholder="Geçmişte ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : groupedHistory.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="bi bi-clock-history"></i>
          </div>
          <p className="fw-medium mb-1">Henüz geçmiş kaydı yok</p>
          <p className="text-muted small mb-0">
            Listeden ürünleri tamamlandı işaretledikçe burada tarih sırasıyla birikir.
          </p>
        </div>
      ) : (
        <div className="history-groups">
          {groupedHistory.map((bucket) => (
            <section key={bucket.label} className="category-section">
              <div className="category-section-header">
                <span className="category-section-title">{bucket.label}</span>
                <span className="category-section-count">{bucket.entries.length}</span>
              </div>

              <div className="item-card-list">
                {bucket.entries.map((entry) => {
                  const cat = getCategoryById(entry.category);
                  const qty = Number(entry.quantity) || 1;
                  return (
                    <div key={entry.id} className="history-row">
                      <div className="history-row-main">
                        <div className="d-flex align-items-center gap-2">
                          <span
                            className="cat-dot-sm"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="history-row-title">{entry.text}</span>
                          {qty !== 1 && (
                            <span className="history-qty-tag">
                              {formatQuantity(qty)}
                            </span>
                          )}
                        </div>
                        <span className="history-row-meta">
                          {cat.label} · {formatShortTime(entry.purchasedAt)}
                        </span>
                      </div>

                      <div className="d-flex align-items-center gap-1">
                        <button
                          type="button"
                          className="catalog-add-btn"
                          onClick={() => handleReAdd(entry)}
                          aria-label={`${entry.text} tekrar listeye ekle`}
                          title="Tekrar listeye ekle"
                        >
                          <i className="bi bi-plus-lg"></i>
                        </button>
                        <button
                          type="button"
                          className="icon-remove-btn"
                          onClick={() => deletePurchase(entry.id)}
                          aria-label={`${entry.text} kaydını kaldır`}
                          title="Kaydı kaldır"
                        >
                          <i className="bi bi-x-lg"></i>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <UndoToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default History;
