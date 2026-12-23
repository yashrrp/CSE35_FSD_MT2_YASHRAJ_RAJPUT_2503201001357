import { useEffect, useRef } from 'react';
import { formatPrice } from '../utils.js';
import CartItem from './CartItem.jsx';

export default function CartDrawer({
  open,
  cart,
  summary,
  error,
  pendingId,
  clearing,
  onClose,
  onUpdate,
  onRemove,
  onClear,
}) {
  const closeButton = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    closeButton.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`drawer-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer ${open ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        aria-hidden={!open}
        inert={!open ? '' : undefined}
      >
        <div className="cart-head">
          <div>
            <h2 id="cart-title">Your cart</h2>
            <p className="muted">
              {summary.totalQuantity} {summary.totalQuantity === 1 ? 'item' : 'items'} ·{' '}
              {summary.distinctItems} {summary.distinctItems === 1 ? 'product' : 'products'}
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            ref={closeButton}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {error && (
          <p className="cart-error" role="alert">
            {error}
          </p>
        )}

        <div className="cart-body">
          {cart.items.length === 0 ? (
            <div className="cart-empty">
              <p className="cart-empty-icon" aria-hidden="true">🛍️</p>
              <h3>Your cart is empty</h3>
              <p className="muted">Add a product and it will show up here.</p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Browse products
              </button>
            </div>
          ) : (
            <ul className="cart-items">
              {cart.items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  pending={pendingId === item.id || clearing}
                  onUpdate={onUpdate}
                  onRemove={onRemove}
                />
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="cart-foot">
            <div className="summary" aria-label="Cart summary">
              <div className="summary-row">
                <span>Products</span>
                <span>{summary.distinctItems}</span>
              </div>
              <div className="summary-row">
                <span>Total quantity</span>
                <span>{summary.totalQuantity}</span>
              </div>
              <div className="summary-row summary-total">
                <span>Subtotal</span>
                <span>{formatPrice(summary.subtotal)}</span>
              </div>
            </div>

            <div className="cart-actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={onClear}
                disabled={clearing}
              >
                {clearing ? 'Clearing…' : 'Clear cart'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
