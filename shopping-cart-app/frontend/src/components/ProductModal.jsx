import { useEffect, useRef, useState } from 'react';
import { formatPrice } from '../utils.js';

export default function ProductModal({
  product,
  loading,
  error,
  inCart,
  adding,
  onClose,
  onAdd,
  onRetry,
}) {
  const [quantity, setQuantity] = useState(1);
  const closeButton = useRef(null);
  const isOpen = Boolean(product || loading || error);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButton.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const remainingStock = product ? Math.max(0, product.stock - inCart) : 0;
  const maxSelectable = Math.max(1, remainingStock);
  const safeQuantity = Math.min(quantity, maxSelectable);
  const isOutOfStock = product ? product.stock <= 0 : false;
  const isMaxed = product ? remainingStock <= 0 : false;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="product-modal-title">
            {loading ? 'Loading product…' : error ? 'Could not load product' : product.title}
          </h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            ref={closeButton}
            aria-label="Close product details"
          >
            ✕
          </button>
        </div>

        {loading && (
          <div className="modal-state">
            <p className="muted">Fetching product details from the backend…</p>
          </div>
        )}

        {!loading && error && (
          <div className="modal-state">
            <p className="cart-error" role="alert">
              {error}
            </p>
            <div className="modal-state-actions">
              <button type="button" className="btn btn-primary" onClick={onRetry}>
                Try again
              </button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}

        {!loading && !error && product && (
          <div className="modal-content">
            <div className="modal-image-wrap">
              <img
                className="modal-image"
                src={product.thumbnail}
                alt={product.title}
              />
              {product.discountPercentage >= 10 && (
                <span className="discount-tag">-{Math.round(product.discountPercentage)}%</span>
              )}
            </div>

            <div className="modal-details">
              <p className="product-category">
                {product.category}
                {product.brand ? ` · ${product.brand}` : ''}
              </p>

              <p className="modal-description">{product.description}</p>

              <div className="modal-price-row">
                <span className="modal-price">{formatPrice(product.price)}</span>
                {product.rating ? (
                  <span className="rating">★ {Number(product.rating).toFixed(1)}</span>
                ) : null}
              </div>

              <p className={`stock ${product.stock <= 5 ? 'stock-low' : ''}`}>
                {isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}
                {inCart > 0 ? ` · ${inCart} already in cart` : ''}
              </p>

              {!isOutOfStock && !isMaxed && (
                <div className="modal-qty-row">
                  <span className="muted">Quantity</span>
                  <div className="qty-control" aria-label="Select quantity">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={adding || safeQuantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span aria-live="polite">{safeQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(remainingStock, q + 1))}
                      disabled={adding || safeQuantity >= remainingStock}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => onAdd(product, safeQuantity)}
                  disabled={adding || isOutOfStock || isMaxed}
                >
                  {isOutOfStock
                    ? 'Out of stock'
                    : isMaxed
                      ? 'Stock limit reached'
                      : adding
                        ? 'Adding…'
                        : `Add ${safeQuantity} to cart`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
