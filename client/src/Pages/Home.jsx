import { useEffect, useMemo, useRef, useState } from 'react';
import { useData } from '../context/DataContext';
import { getCategoryById } from '../utils/categories';
import { buildSuggestions } from '../utils/catalog';
import { formatQuantity, formatShortTime } from '../utils/analytics';
import QuantityScrubber from '../components/QuantityScrubber';
import ShoppingItemRow from '../components/ShoppingItemRow';
import ItemDetailSheet from '../components/ItemDetailSheet';
import CategoryOrderSheet from '../components/CategoryOrderSheet';
import UndoToast from '../components/UndoToast';

function Home() {
  const {
    activeItems,
    completedItems,
    scoredProducts,
    activeKeysSet,
    categoryOrder,
    loading,
    error,
    addItem,
    completeItem,
    uncompleteItem,
    updateItem,
    deleteItem,
    restoreItem,
    reorderCategoryItems,
    updateCategoryOrder,
    clearCompletedItems,
  } = useData();

  const [filterMode, setFilterMode] = useState('all'); // all | market | task
  const [inputValue, setInputValue] = useState('');
  const [inputQuantity, setInputQuantity] = useState(1);
  const [inputFocused, setInputFocused] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const [completedOpen, setCompletedOpen] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const inputRef = useRef(null);

  // Drag-to-reorder state within a category
  const [dragState, setDragState] = useState(null); // { itemId, categoryId, overItemId }
  const dragRef = useRef(null);

  const showToast = (message, onUndo = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, onUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Build ordered category sections
  const orderedCategories = useMemo(() => {
    const marketIds = categoryOrder.filter((id) => id !== 'isler');
    if (filterMode === 'market') return marketIds;
    if (filterMode === 'task') return ['isler'];
    return [...marketIds, 'isler'];
  }, [categoryOrder, filterMode]);

  const groupedActive = useMemo(() => {
    const map = new Map();
    for (const item of activeItems) {
      const catId = item.category || (item.type === 'task' ? 'isler' : 'diger');
      if (!map.has(catId)) map.set(catId, []);
      map.get(catId).push(item);
    }

    return orderedCategories
      .filter((catId) => map.has(catId) && map.get(catId).length > 0)
      .map((catId) => ({
        category: getCategoryById(catId),
        items: map.get(catId),
      }));
  }, [activeItems, orderedCategories]);

  const filteredCompleted = useMemo(() => {
    return completedItems.filter((item) => {
      const isTask = item.category === 'isler' || item.type === 'task';
      if (filterMode === 'market') return !isTask;
      if (filterMode === 'task') return isTask;
      return true;
    });
  }, [completedItems, filterMode]);

  // Smart autocomplete & category browse ("manav", "mandıra", "hijyen", etc.)
  const suggestionResult = useMemo(
    () => buildSuggestions(inputValue, scoredProducts, activeKeysSet),
    [inputValue, scoredProducts, activeKeysSet]
  );

  const handleAdd = async (textOverride = null, extraOptions = {}) => {
    const raw = textOverride !== null ? textOverride : inputValue;
    const trimmed = raw.trim();
    if (!trimmed) return;

    const qty = extraOptions.quantity ?? inputQuantity;
    const forcedCategory =
      extraOptions.category || (filterMode === 'task' ? 'isler' : undefined);

    if (!extraOptions.keepInput) {
      setInputValue('');
    }
    setInputQuantity(1);

    try {
      const res = await addItem(trimmed, {
        quantity: qty,
        category: forcedCategory,
      });
      if (res?.merged) {
        showToast(`"${res.finalName}" miktarı güncellendi`);
      } else if (res?.corrected && textOverride === null) {
        showToast(`"${res.finalName}" olarak eklendi`);
      } else if (extraOptions.keepInput && res?.finalName) {
        showToast(`"${res.finalName}" eklendi`);
      }
    } catch (err) {
      console.error('Add item failed:', err);
      showToast('Ürün eklenemedi');
    }
  };

  const handleComplete = async (item) => {
    try {
      await completeItem(item);
      showToast(`"${item.text}" alındı`, () => {
        uncompleteItem(item);
      });
    } catch (err) {
      console.error('Complete failed:', err);
      showToast('Güncellenemedi');
    }
  };

  const handleDelete = async (item) => {
    const snapshot = { ...item };
    try {
      await deleteItem(item.id);
      showToast(`"${item.text}" silindi`, () => {
        restoreItem(snapshot);
      });
    } catch (err) {
      console.error('Delete failed:', err);
      showToast('Silinemedi');
    }
  };

  const handleQuantityChange = async (item, nextQty) => {
    try {
      await updateItem(item, { quantity: nextQty });
    } catch (err) {
      console.error('Quantity update failed:', err);
    }
  };

  // Drag-to-reorder handlers using pointer events on the drag handle
  const handleDragHandlePointerDown = (e, item) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const categoryId = item.category || (item.type === 'task' ? 'isler' : 'diger');
    const initial = { itemId: item.id, categoryId, overItemId: item.id };
    dragRef.current = initial;
    setDragState(initial);

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }

    const handleMove = (moveEvent) => {
      moveEvent.preventDefault();
      const targetEl = document
        .elementFromPoint(moveEvent.clientX, moveEvent.clientY)
        ?.closest?.('[data-item-id]');
      const overId = targetEl?.getAttribute?.('data-item-id');
      if (overId && dragRef.current && overId !== dragRef.current.overItemId) {
        // Only reorder within the same category group
        const group = groupedActive.find((g) => g.category.id === dragRef.current.categoryId);
        if (group?.items.some((it) => it.id === overId)) {
          dragRef.current = { ...dragRef.current, overItemId: overId };
          setDragState({ ...dragRef.current });
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(5);
          }
        }
      }
    };

    const handleUp = async () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);

      const finalDrag = dragRef.current;
      dragRef.current = null;
      setDragState(null);

      if (!finalDrag || finalDrag.itemId === finalDrag.overItemId) return;

      const group = groupedActive.find((g) => g.category.id === finalDrag.categoryId);
      if (!group) return;

      const list = [...group.items];
      const fromIdx = list.findIndex((it) => it.id === finalDrag.itemId);
      const toIdx = list.findIndex((it) => it.id === finalDrag.overItemId);
      if (fromIdx === -1 || toIdx === -1) return;

      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      await reorderCategoryItems(list);
    };

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const marketCount = activeItems.filter(
    (it) => it.category !== 'isler' && it.type !== 'task'
  ).length;
  const taskCount = activeItems.length - marketCount;

  return (
    <div className="page-container has-quick-add">
      {/* Compact Top Filter & Aisle Order Bar */}
      <div className="filter-bar">
        <div className="segmented-control" role="tablist" aria-label="Liste filtresi">
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'all'}
            className={`segment-btn${filterMode === 'all' ? ' is-active' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            Tümü {activeItems.length > 0 && <span className="seg-count">{activeItems.length}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'market'}
            className={`segment-btn${filterMode === 'market' ? ' is-active' : ''}`}
            onClick={() => setFilterMode('market')}
          >
            Market {marketCount > 0 && <span className="seg-count">{marketCount}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'task'}
            className={`segment-btn${filterMode === 'task' ? ' is-active' : ''}`}
            onClick={() => setFilterMode('task')}
          >
            İşler {taskCount > 0 && <span className="seg-count">{taskCount}</span>}
          </button>
        </div>

        <button
          type="button"
          className="icon-circle-btn"
          onClick={() => setOrderSheetOpen(true)}
          aria-label="Reyon sırasını düzenle"
          title="Reyon sırası"
        >
          <i className="bi bi-arrow-down-up"></i>
        </button>
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

      {loading ? (
        <div className="empty-state">
          <div className="spinner-border spinner-border-sm text-primary mb-2" role="status" />
          <p className="mb-0">Liste yükleniyor...</p>
        </div>
      ) : (
        <>
          {groupedActive.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className={filterMode === 'task' ? 'bi bi-check2-circle' : 'bi bi-basket2'}></i>
              </div>
              <p className="fw-medium mb-1">
                {filterMode === 'task' ? 'Yapılacak iş yok' : 'Liste şimdilik boş'}
              </p>
              <p className="text-muted small mb-0">
                Aşağıdan hızlıca yazıp ekleyebilir veya Sık Alınanlar&apos;dan seçebilirsin.
              </p>
            </div>
          ) : (
            <div className="category-groups">
              {groupedActive.map(({ category, items }) => (
                <section key={category.id} className="category-section">
                  <div className="category-section-header">
                    <span
                      className="cat-dot"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="category-section-title">{category.label}</span>
                    <span className="category-section-count">{items.length}</span>
                  </div>
                  <div className="item-card-list">
                    {items.map((item) => (
                      <ShoppingItemRow
                        key={item.id}
                        item={item}
                        onComplete={handleComplete}
                        onQuantityChange={handleQuantityChange}
                        onOpenDetail={setEditingItem}
                        onDelete={handleDelete}
                        onDragHandlePointerDown={handleDragHandlePointerDown}
                        isDragging={dragState?.itemId === item.id}
                        isDropTarget={
                          dragState?.overItemId === item.id &&
                          dragState?.itemId !== item.id
                        }
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Recently Completed Tray */}
          {filteredCompleted.length > 0 && (
            <section className="completed-section">
              <div className="completed-header">
                <button
                  type="button"
                  className="completed-toggle-btn"
                  onClick={() => setCompletedOpen((prev) => !prev)}
                >
                  <i
                    className={`bi ${
                      completedOpen ? 'bi-chevron-down' : 'bi-chevron-right'
                    }`}
                  ></i>
                  <span>Alınanlar ({filteredCompleted.length})</span>
                </button>
                <button
                  type="button"
                  className="text-action-btn"
                  onClick={clearCompletedItems}
                >
                  Temizle
                </button>
              </div>

              {completedOpen && (
                <div className="item-card-list completed-card-list">
                  {filteredCompleted.map((item) => {
                    const timeText = formatShortTime(item.completedAt || item.updatedAt);
                    const qty = Number(item.quantity) || 1;
                    return (
                      <div key={item.id} className="completed-row">
                        <button
                          type="button"
                          className="readd-btn"
                          onClick={() => uncompleteItem(item)}
                          aria-label={`${item.text} tekrar listeye ekle`}
                        >
                          <i className="bi bi-arrow-counterclockwise"></i>
                        </button>
                        <div className="completed-row-info">
                          <span className="completed-row-title">{item.text}</span>
                          <span className="completed-row-meta">
                            {timeText}
                            {qty !== 1 && ` · ${formatQuantity(qty)}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="icon-remove-btn"
                          onClick={() => handleDelete(item)}
                          aria-label={`${item.text} kaldır`}
                          title="Kaldır"
                        >
                          <i className="bi bi-x-lg"></i>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Fixed Thumb-Zone Quick Add Bar */}
      <div className="quick-add-dock">
        {(inputFocused || suggestionResult.mode === 'category') &&
          suggestionResult.items.length > 0 && (
            <div className="autocomplete-tray" role="listbox" aria-label="Öneriler">
              {suggestionResult.mode === 'category' && suggestionResult.categoryId && (
                <span
                  className="autocomplete-cat-badge"
                  style={{
                    backgroundColor: getCategoryById(suggestionResult.categoryId).bg,
                    color: getCategoryById(suggestionResult.categoryId).color,
                  }}
                >
                  {getCategoryById(suggestionResult.categoryId).label}
                </span>
              )}
              {suggestionResult.items.map((sug) => {
                const cat = getCategoryById(sug.category);
                const isCategoryBrowse = suggestionResult.mode === 'category';
                return (
                  <button
                    key={sug.name}
                    type="button"
                    className={`autocomplete-chip${sug.inList ? ' is-in-list' : ''}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      handleAdd(sug.name, {
                        category: filterMode === 'task' ? 'isler' : sug.category,
                        quantity:
                          inputQuantity !== 1 ? inputQuantity : sug.lastQuantity || 1,
                        keepInput: isCategoryBrowse,
                      })
                    }
                  >
                    <span
                      className="cat-dot-sm"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{sug.name}</span>
                    {sug.inList ? (
                      <i className="bi bi-check-lg chip-check"></i>
                    ) : (
                      sug.count > 0 && <span className="chip-meta">{sug.count}×</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

        <form
          className="quick-add-bar"
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
        >
          <input
            ref={inputRef}
            type="text"
            className="quick-add-input"
            placeholder={
              filterMode === 'task'
                ? 'Yapılacak iş ekle...'
                : 'Ürün ekle veya "manav" yaz...'
            }
            maxLength={200}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setTimeout(() => setInputFocused(false), 180)}
          />

          {inputValue && (
            <button
              type="button"
              className="quick-add-clear"
              onClick={() => {
                setInputValue('');
                inputRef.current?.focus();
              }}
              aria-label="Yazıyı temizle"
            >
              <i className="bi bi-x"></i>
            </button>
          )}

          <QuantityScrubber
            value={inputQuantity}
            onChange={setInputQuantity}
            ariaLabel="Eklenecek miktar"
          />

          <button
            type="submit"
            className="quick-add-submit"
            disabled={!inputValue.trim()}
            aria-label="Listeye ekle"
          >
            <i className="bi bi-plus-lg"></i>
          </button>
        </form>
      </div>

      <ItemDetailSheet
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={updateItem}
        onDelete={handleDelete}
      />

      <CategoryOrderSheet
        open={orderSheetOpen}
        order={categoryOrder}
        onClose={() => setOrderSheetOpen(false)}
        onSave={updateCategoryOrder}
      />

      <UndoToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default Home;