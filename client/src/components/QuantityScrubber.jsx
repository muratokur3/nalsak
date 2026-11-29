import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatQuantity } from '../utils/analytics';

const QUANTITY_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];

/**
 * Scroll-safe quantity button:
 * - Never intercepts page scrolling on mobile.
 * - Tap to open a clean floating number picker right beside the button.
 */
function QuantityScrubber({ value = 1, onChange, size = 'md', ariaLabel = 'Miktar seç' }) {
  const buttonRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [anchorPos, setAnchorPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (e) => {
      if (buttonRef.current && buttonRef.current.contains(e.target)) return;
      if (e.target.closest?.('.qty-wheel-portal')) return;
      setOpen(false);
    };

    const handleScroll = () => setOpen(false);
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleToggle = (e) => {
    e.stopPropagation();
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const menuHalfHeight = 128;
      const menuHalfWidth = 74;
      const clampedY = Math.min(
        window.innerHeight - menuHalfHeight - 14,
        Math.max(menuHalfHeight + 14, rect.top + rect.height / 2)
      );
      const clampedX = Math.min(
        window.innerWidth - menuHalfWidth - 10,
        Math.max(menuHalfWidth + 10, rect.left + rect.width / 2)
      );
      setAnchorPos({ x: clampedX, y: clampedY });
    }
    setOpen((prev) => !prev);
  };

  const isHighlighted = Number(value) !== 1;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`qty-pill qty-pill-${size}${isHighlighted ? ' is-accent' : ''}${
          open ? ' is-active' : ''
        }`}
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        title="Miktar seç"
      >
        <span className="qty-pill-value">{formatQuantity(value)}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="qty-wheel-portal qty-wheel-menu"
            style={{ left: `${anchorPos.x}px`, top: `${anchorPos.y}px` }}
            role="listbox"
            aria-label="Miktar listesi"
          >
            <div className="qty-menu-hint">Miktar</div>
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
                      setOpen(false);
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
