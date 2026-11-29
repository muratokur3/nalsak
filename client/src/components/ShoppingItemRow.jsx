import { useRef, useState } from 'react';
import QuantityScrubber from './QuantityScrubber';

const SWIPE_DELETE_THRESHOLD = 92;

function ShoppingItemRow({
  item,
  onComplete,
  onQuantityChange,
  onOpenDetail,
  onDelete,
  onDragHandlePointerDown,
  isDragging = false,
  isDropTarget = false,
}) {
  const [swipeX, setSwipeX] = useState(0);
  const swipeRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    locked: null,
  });

  const handleTouchStart = (e) => {
    if (e.target.closest?.('.qty-pill') || e.target.closest?.('.drag-handle-btn')) {
      return;
    }
    const touch = e.touches[0];
    swipeRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      locked: null,
    };
  };

  const handleTouchMove = (e) => {
    if (!swipeRef.current.active) return;
    const touch = e.touches[0];
    const dx = touch.clientX - swipeRef.current.startX;
    const dy = touch.clientY - swipeRef.current.startY;

    if (!swipeRef.current.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swipeRef.current.locked = 'x';
      } else if (Math.abs(dy) > 10) {
        swipeRef.current.locked = 'y';
        swipeRef.current.active = false;
        return;
      } else {
        return;
      }
    }

    if (swipeRef.current.locked === 'x') {
      const clamped = Math.max(-120, Math.min(0, dx));
      setSwipeX(clamped);
    }
  };

  const handleTouchEnd = () => {
    if (!swipeRef.current.active) return;
    swipeRef.current.active = false;
    if (swipeX <= -SWIPE_DELETE_THRESHOLD) {
      setSwipeX(0);
      onDelete(item);
    } else {
      setSwipeX(0);
    }
  };

  return (
    <div
      className={`item-row-shell${isDragging ? ' is-dragging' : ''}${
        isDropTarget ? ' is-drop-target' : ''
      }`}
      data-item-id={item.id}
    >
      <div className="item-swipe-bg" aria-hidden="true">
        <i className="bi bi-x-circle"></i>
        <span>Kaldır</span>
      </div>

      <div
        className="item-row"
        style={{
          transform: swipeX ? `translateX(${swipeX}px)` : undefined,
          transition: swipeRef.current.active ? 'none' : 'transform 0.2s ease',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <button
          type="button"
          className="item-check-btn"
          onClick={() => onComplete(item)}
          aria-label={`${item.text} alındı olarak işaretle`}
        >
          <span className="item-check-circle" />
        </button>

        <button
          type="button"
          className="item-text-btn"
          onClick={() => onOpenDetail(item)}
        >
          <span className="item-title">{item.text}</span>
          {item.note && <span className="item-note">{item.note}</span>}
        </button>

        <div className="item-actions">
          <QuantityScrubber
            value={item.quantity ?? 1}
            onChange={(nextQty) => onQuantityChange(item, nextQty)}
            ariaLabel={`${item.text} miktarı`}
          />

          <button
            type="button"
            className="drag-handle-btn"
            onPointerDown={(e) => onDragHandlePointerDown(e, item)}
            aria-label={`${item.text} sırasını değiştir`}
            title="Sıralamak için sürükle"
          >
            <i className="bi bi-grip-vertical"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ShoppingItemRow;
