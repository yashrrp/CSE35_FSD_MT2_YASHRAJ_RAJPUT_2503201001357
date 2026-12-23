import { formatPrice } from '../utils.js';

export default function CartItem({ item, pending, onUpdate, onRemove }) {
  const atMin = item.quantity <= 1;
  const atMax = item.quantity >= item.stock;

  return (
    <li className="cart-item">
      <img className="cart-item-image" src={item.thumbnail} alt={item.title} width="64" height="64" />

      <div className="cart-item-info">
        <p className="cart-item-title">{item.title}</p>
        <p className="cart-item-price">
          {formatPrice(item.price)} each
          {item.stock <= 5 ? <span className="stock-low"> · {item.stock} left</span> : null}
        </p>

        <div className="qty-row">
          <div className="qty-control" aria-label={`Quantity for ${item.title}`}>
            <button
              type="button"
              onClick={() => onUpdate(item.id, item.quantity - 1)}
              disabled={pending || atMin}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span aria-live="polite">{item.quantity}</span>
            <button
              type="button"
              onClick={() => onUpdate(item.id, item.quantity + 1)}
              disabled={pending || atMax}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="link-button"
            onClick={() => onRemove(item.id)}
            disabled={pending}
          >
            Remove
          </button>
        </div>
      </div>

      <p className="cart-item-total">{formatPrice(item.lineTotal)}</p>
    </li>
  );
}
