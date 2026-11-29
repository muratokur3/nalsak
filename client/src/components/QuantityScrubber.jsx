import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatQuantity } from '../utils/analytics';

const QUANTITY_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];
const PIXELS_PER_STEP = 26;
const DRAG_THRESHOLD = 6;

function findNearestIndex(value) {
  const num = Number(value) || 1;
  let bestIdx = 1; // defaults to 1
  let bestDiff = Infinity;
  QUANTITY_STEPS.forEach((step, idx) => {
    const diff = Math.abs(step - num);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

/**
 * Apple-style tactile quantity pill:
 * - Press and drag vertically (up/down) to scrub smoothly through numbers; release to commit.
 * - Quick tap opens the compact wheel menu so users can also pick with a single tap.
 */
function QuantityScrubber({ value = 1, onChange, size = 'md', ariaLabel = 'Miktar seç' }) {
  const buttonRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [tapOpen, setTapOpen] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(() => findNearestIndex(value));
  const [anchorPos, setAnchorPos] = useState({ x: 0, y: 0 });

  const stateRef = useRef({
    pointerId: null,
    startY: 0,
    startIdx: 1,
    hasMoved: false,
    currentIdx: 1,
  });

  useEffect(() => {
    if (!dragging) {
      setPreviewIdx(findNearestIndex(value));
    }
  }, [value, dragging]);

  useEffect(() => {
    if (!tapOpen) return undefined;
    const handleOutside = (e) => {
      if (buttonRef.current && buttonRef.current.contains(e.target)) return;
      if (e.target.closest?.('.qty-wheel-portal')) return;
      setTapOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [tapOpen]);

  const updateAnchor = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const wheelHalfHeight = 104;
    const clampedY = Math.min(
      window.innerHeight - wheelHalfHeight - 16,
      Math.max(wheelHalfHeight + 16, rect.top + rect.height / 2)
    );
    const clampedX = Math.min(
      window.innerWidth - 44,
      Math.max(44, rect.left + rect.width / 2)
    );
    setAnchorPos({ x: clampedX, y: clampedY });
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.stopPropagation();

    const startIdx = findNearestIndex(value);
    stateRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startIdx,
      hasMoved: false,
      currentIdx: startIdx,
    };

    updateAnchor();
    setPreviewIdx(startIdx);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }
  };

  const handlePointerMove = (e) => {
    if (stateRef.current.pointerId !== e.pointerId) return;

    const deltaY = stateRef.current.startY - e.clientY; // drag UP => larger number
    if (!stateRef.current.hasMoved && Math.abs(deltaY) >= DRAG_THRESHOLD) {
      stateRef.current.hasMoved = true;
      setTapOpen(false);
      setDragging(true);
    }

    if (!stateRef.current.hasMoved) return;

    const stepOffset = Math.round(deltaY / PIXELS_PER_STEP);
    const nextIdx = Math.max(
      0,
      Math.min(QUANTITY_STEPS.length - 1, stateRef.current.startIdx + stepOffset)
    );

    if (nextIdx !== stateRef.current.currentIdx) {
      stateRef.current.currentIdx = nextIdx;
      setPreviewIdx(nextIdx);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(6);
      }
    }
  };

  const finishPointer = (e, commit) => {
    if (stateRef.current.pointerId !== e.pointerId) return;
    const wasDragging = stateRef.current.hasMoved;
    const finalIdx = stateRef.current.currentIdx;
    stateRef.current.pointerId = null;
    stateRef.current.hasMoved = false;

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (wasDragging) {
      setDragging(false);
      if (commit) {
        const nextVal = QUANTITY_STEPS[finalIdx];
        if (nextVal !== Number(value)) {
          onChange(nextVal);
        }
      }
    } else if (commit) {
      updateAnchor();
      setTapOpen((prev) => !prev);
    }
  };

  const isHighlighted = Number(value) !== 1;
  const activeValue = dragging ? QUANTITY_STEPS[previewIdx] : value;

  // Show 5 visible slots centered on previewIdx while dragging
  const wheelVisibleIndices = [-2, -1, 0, 1, 2].map((offset) => previewIdx + offset);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`qty-pill qty-pill-${size}${isHighlighted ? ' is-accent' : ''}${
          dragging || tapOpen ? ' is-active' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, true)}
        onPointerCancel={(e) => finishPointer(e, false)}
        onClick={(e) => e.stopPropagation()}
        aria-label={ariaLabel}
        title="Yukarı/aşağı sürükle veya dokun"
      >
        <span className="qty-pill-value">{formatQuantity(activeValue)}</span>
      </button>

      {dragging &&
        createPortal(
          <div
            className="qty-wheel-portal qty-wheel-scrub"
            style={{ left: `${anchorPos.x}px`, top: `${anchorPos.y}px` }}
            aria-hidden="true"
          >
            <div className="qty-wheel-highlight" />
            {wheelVisibleIndices.map((idx, pos) => {
              const stepVal = QUANTITY_STEPS[idx];
              const distance = Math.abs(pos - 2);
              return (
                <div
                  key={`${pos}-${idx}`}
                  className={`qty-wheel-item dist-${distance}`}
                >
                  {stepVal !== undefined ? formatQuantity(stepVal) : ''}
                </div>
              );
            })}
          </div>,
          document.body
        )}

      {tapOpen &&
        !dragging &&
        createPortal(
          <div
            className="qty-wheel-portal qty-wheel-menu"
            style={{ left: `${anchorPos.x}px`, top: `${anchorPos.y}px` }}
            role="listbox"
            aria-label="Miktar listesi"
          >
            <div className="qty-menu-hint">Sürükle veya seç</div>
            <div className="qty-menu-list">
              {QUANTITY_STEPS.map((step) => {
                const selected = Number(value) === step;
                return (
                  <button
                    key={step}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`qty-menu-option${selected ? ' is-selected' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(step);
                      setTapOpen(false);
                    }}
                  >
                    {formatQuantity(step)}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default QuantityScrubber;
