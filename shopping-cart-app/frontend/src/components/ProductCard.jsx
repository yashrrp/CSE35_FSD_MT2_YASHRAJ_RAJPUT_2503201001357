import { formatPrice } from '../utils.js';

export default function ProductCard({ product, inCart, adding, onAdd, onSelect }) {
  const isMaxed = inCart >= product.stock;
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-image-button"
        onClick={() => onSelect(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <div className="product-image-wrap">
          <img
            className="product-image"
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            width="300"
            height="220"
          />
          {product.discountPercentage >= 10 && (
            <span className="discount-tag">-{Math.round(product.discountPercentage)}%</span>
          )}
        </div>
      </button>

      <div className="product-body">
        <p className="product-category">{product.category}</p>
        <h3 className="product-title">
          <button
            type="button"
            className="product-title-button"
            onClick={() => onSelect(product.id)}
          >
            {product.title}
          </button>
        </h3>
        <p className="product-meta">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.rating ? <span className="rating">★ {Number(product.rating).toFixed(1)}</span> : null}
        </p>
        <p className={`stock ${product.stock <= 5 ? 'stock-low' : ''}`}>
          {isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}
          {inCart > 0 ? ` · ${inCart} in cart` : ''}
        </p>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => onAdd(product)}
            disabled={adding || isOutOfStock || isMaxed}
          >
            {isOutOfStock
              ? 'Out of stock'
              : isMaxed
                ? 'Stock limit reached'
                : adding
                  ? 'Adding…'
                  : 'Add to cart'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => onSelect(product.id)}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
