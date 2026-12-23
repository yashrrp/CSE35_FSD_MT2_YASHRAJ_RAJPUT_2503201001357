export default function Header({ totalQuantity, onOpenCart }) {
  return (
    <header className="header">
      <div className="header-inner">
        <a className="brand" href="#top" aria-label="Simple Shop home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>Simple Shop</span>
        </a>

        <button type="button" className="cart-button" onClick={onOpenCart}>
          <span aria-hidden="true">🛒</span>
          <span>Cart</span>
          <span className="cart-badge" aria-label={`${totalQuantity} items in cart`}>
            {totalQuantity}
          </span>
        </button>
      </div>
    </header>
  );
}
