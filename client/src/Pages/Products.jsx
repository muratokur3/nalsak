import { useMemo, useRef, useState } from 'react';
import { useData } from '../context/DataContext';
import {
  ALL_CATEGORIES,
  getCategoryById,
  normalizeText,
} from '../utils/categories';
import { BUILTIN_CATALOG, editDistance } from '../utils/catalog';
import {
  formatIntervalHint,
  formatShortTime,
  isProductDueSoon,
} from '../utils/analytics';
import QuantityScrubber from '../components/QuantityScrubber';
import UndoToast from '../components/UndoToast';

function Products() {
  const { scoredProducts, activeKeysSet, addItem, deleteProduct, loading } = useData();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [qtyDrafts, setQtyDrafts] = useState({});
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = (message) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ message });
    timerRef.current = setTimeout(() => setToast(null), 2400);
  };

  const isStarterMode = !loading && scoredProducts.length === 0;

  const displayedList = useMemo(() => {
    const q = normalizeText(search);
    const compactQ = q.replace(/\s+/g, '');

    const combined = [];
    const seen = new Set();

    for (const prod of scoredProducts) {
      const key = prod.normalizedKey || normalizeText(prod.name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push(prod);
    }

    // Include built-in catalog items when starting out, searching, or browsing a category
    const includeCatalog = isStarterMode || Boolean(q) || selectedCat !== 'all';
    if (includeCatalog) {
      for (const item of BUILTIN_CATALOG) {
        const key = normalizeText(item.name);
        if (seen.has(key)) continue;
        seen.add(key);
        combined.push({
          id: `catalog_${key}`,
          name: item.name,
          normalizedKey: key,
          category: item.category,
          purchaseCount: 0,
          lastQuantity: 1,
          isStarter: true,
        });
      }
    }

    return combined.filter((prod) => {
      if (selectedCat !== 'all' && (prod.category || 'diger') !== selectedCat) {
        return false;
      }
      if (!q) return true;
      const pKey = prod.normalizedKey || normalizeText(prod.name);
      const pCompact = pKey.replace(/\s+/g, '');
      if (pKey.includes(q) || pCompact.includes(compactQ)) return true;
      if (compactQ.length >= 4 && editDistance(compactQ, pCompact) <= 2) return true;
      return false;
    });
  }, [scoredProducts, search, selectedCat, isStarterMode]);

  const handleQuickAdd = async (prod) => {
    const qty = qtyDrafts[prod.id] ?? prod.lastQuantity ?? 1;
    try {
      const res = await addItem(prod.name, {
        category: prod.category,
        quantity: qty,
      });
      showToast(
        res?.merged
          ? `"${prod.name}" miktarı artırıldı`
          : `"${prod.name}" listeye eklendi`
      );
    } catch (err) {
      console.error('Quick add failed:', err);
      showToast('Eklenemedi');
    }
  };

  return (
    <div className="page-container">
      <div className="page-head">
        <h1 className="page-title">Sık Alınanlar</h1>
        <p className="page-subtitle">
          {isStarterMode
            ? 'Alışveriş yaptıkça kişisel sıklık listen burada otomatik oluşur.'
            : 'Alım sıklığı ve tarihine göre puanlanmış ürünlerin.'}
        </p>
      </div>

      <div className="search-box-wrap">
        <i className="bi bi-search search-box-icon"></i>
        <input
          type="search"
          className="search-box-input"
          placeholder="Ürün ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="pill-scroll-row" role="tablist" aria-label="Kategori filtresi">
        <button
          type="button"
          className={`filter-pill${selectedCat === 'all' ? ' is-active' : ''}`}
          onClick={() => setSelectedCat('all')}
        >
          Tümü
        </button>
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`filter-pill${selectedCat === cat.id ? ' is-active' : ''}`}
            onClick={() => setSelectedCat(cat.id)}
          >
            <span className="cat-dot-sm" style={{ backgroundColor: cat.color }} />
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : displayedList.length === 0 ? (
        <div className="empty-state">
          <p className="mb-0 text-muted">Aramaya uygun ürün bulunamadı.</p>
        </div>
      ) : (
        <div className="item-card-list">
          {displayedList.map((prod) => {
            const key = prod.normalizedKey || normalizeText(prod.name);
            const inList = activeKeysSet.has(key);
            const cat = getCategoryById(prod.category);
            const dueSoon = !prod.isStarter && isProductDueSoon(prod);
            const intervalText = formatIntervalHint(prod.avgIntervalDays);
            const lastText = prod.lastPurchasedAt
              ? formatShortTime(prod.lastPurchasedAt)
              : '';
            const currentQty = qtyDrafts[prod.id] ?? prod.lastQuantity ?? 1;

            return (
              <div key={prod.id} className="catalog-row">
                <div className="catalog-row-main">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span
                      className="cat-dot-sm"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="catalog-row-title">{prod.name}</span>
                    {dueSoon && <span className="due-badge">Yaklaştı</span>}
                  </div>

                  <div className="catalog-row-meta">
                    <span>{cat.label}</span>
                    {prod.purchaseCount > 0 && <span>· {prod.purchaseCount} kez</span>}
                    {intervalText && <span>· {intervalText}</span>}
                    {lastText && <span>· Son: {lastText}</span>}
                  </div>
                </div>

                <div className="catalog-row-actions">
                  <QuantityScrubber
                    value={currentQty}
                    onChange={(nextVal) =>
                      setQtyDrafts((prev) => ({ ...prev, [prod.id]: nextVal }))
                    }
                    ariaLabel={`${prod.name} miktarı`}
                  />

                  <button
                    type="button"
                    className={`catalog-add-btn${inList ? ' is-in-list' : ''}`}
                    onClick={() => handleQuickAdd(prod)}
                    aria-label={`${prod.name} listeye ekle`}
                    title={inList ? 'Listede var (tekrar ekle)' : 'Listeye ekle'}
                  >
                    <i className={`bi ${inList ? 'bi-check-lg' : 'bi-plus-lg'}`}></i>
                  </button>

                  {!prod.isStarter && (
                    <button
                      type="button"
                      className="icon-remove-btn"
                      onClick={() => deleteProduct(prod.id)}
                      aria-label={`${prod.name} katalogdan kaldır`}
                      title="Katalogdan kaldır"
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <UndoToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default Products;
