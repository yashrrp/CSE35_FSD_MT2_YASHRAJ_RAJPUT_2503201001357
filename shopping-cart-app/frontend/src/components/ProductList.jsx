import ProductCard from './ProductCard.jsx';

function SkeletonGrid() {
  return (
    <div className="product-grid" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, index) => (
        <div className="product-card skeleton" key={index}>
          <div className="skeleton-image" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
          <div className="skeleton-line tiny" />
        </div>
      ))}
    </div>
  );
}

export default function ProductList({
  products,
  loading,
  error,
  activeQuery,
  cartQuantityById,
  addingId,
  onAdd,
  onSelect,
  onRetry,
  onResetSearch,
}) {
  if (loading) {
    return (
      <section className="products-section" aria-busy="true" aria-label="Loading products">
        <p className="sr-only">Loading products…</p>
        <SkeletonGrid />
      </section>
    );
  }

  if (error) {
    return (
      <section className="products-section">
        <div className="state-box" role="alert">
          <h2>Could not load products</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="products-section">
        <div className="state-box">
          <h2>No products found</h2>
          <p>
            {activeQuery
              ? `No product matches "${activeQuery}". Try a different word.`
              : 'The product list is empty.'}
          </p>
          {activeQuery && (
            <button type="button" className="btn btn-secondary" onClick={onResetSearch}>
              Show all products
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="products-section" aria-label="Products">
      <div className="section-head">
        <h2>{activeQuery ? `Results for "${activeQuery}"` : 'All products'}</h2>
        <p className="muted">
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            inCart={cartQuantityById[product.id] || 0}
            adding={addingId === product.id}
            onAdd={onAdd}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}
