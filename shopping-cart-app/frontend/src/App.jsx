import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addToCart,
  clearCart,
  getCart,
  getCartSummary,
  getProduct,
  getProducts,
  removeCartItem,
  searchProducts,
  updateCartItem,
} from './api.js';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import ProductList from './components/ProductList.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';

const EMPTY_CART = { items: [], distinctItems: 0, totalQuantity: 0, subtotal: 0, total: 0 };
const EMPTY_SUMMARY = { distinctItems: 0, totalQuantity: 0, subtotal: 0, total: 0 };

export default function App() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const [cart, setCart] = useState(EMPTY_CART);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartError, setCartError] = useState('');
  const [pendingId, setPendingId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [addingId, setAddingId] = useState(null);

  const [toast, setToast] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const toastTimer = useRef(null);
  const productRequest = useRef(0);
  const detailRequest = useRef(0);

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const loadProducts = useCallback(async (searchText) => {
    const requestId = ++productRequest.current;
    const trimmed = searchText.trim();

    setProductsLoading(true);
    setProductsError('');

    try {
      const data = trimmed ? await searchProducts(trimmed) : await getProducts();
      if (requestId !== productRequest.current) return;
      setProducts(data.products || []);
      setActiveQuery(trimmed);
    } catch (error) {
      if (requestId !== productRequest.current) return;
      setProducts([]);
      setProductsError(error.message);
      setActiveQuery(trimmed);
    } finally {
      if (requestId === productRequest.current) setProductsLoading(false);
    }
  }, []);

  const refreshCartAndSummary = useCallback(async () => {
    const [cartData, summaryData] = await Promise.all([getCart(), getCartSummary()]);
    setCart(cartData);
    setSummary(summaryData);
  }, []);

  // Cart responses already include totals. Use them at once, then get the summary endpoint.
  function applyCart(cartData) {
    setCart(cartData);
    setSummary({
      distinctItems: cartData.distinctItems,
      totalQuantity: cartData.totalQuantity,
      subtotal: cartData.subtotal,
      total: cartData.total,
    });
    getCartSummary()
      .then(setSummary)
      .catch(() => {});
  }

  useEffect(() => {
    loadProducts('');
    refreshCartAndSummary().catch((error) => setCartError(error.message));
  }, [loadProducts, refreshCartAndSummary]);

  function handleSearch(event) {
    event?.preventDefault();
    loadProducts(query);
  }

  function handleClearSearch() {
    setQuery('');
    loadProducts('');
  }

  async function handleAdd(product, quantity = 1) {
    setAddingId(product.id);
    try {
      const data = await addToCart(product.id, quantity);
      applyCart(data.cart);
      setCartError('');
      showToast(
        'success',
        quantity > 1
          ? `Added ${quantity} × "${product.title}" to the cart.`
          : `Added "${product.title}" to the cart.`,
      );
    } catch (error) {
      showToast('error', error.message);
    } finally {
      setAddingId(null);
    }
  }

  const handleSelectProduct = useCallback(async (id) => {
    const requestId = ++detailRequest.current;
    setSelectedId(id);
    setSelectedProduct(null);
    setDetailLoading(true);
    setDetailError('');

    try {
      const product = await getProduct(id);
      if (requestId !== detailRequest.current) return;
      setSelectedProduct(product);
    } catch (error) {
      if (requestId !== detailRequest.current) return;
      setDetailError(error.message);
    } finally {
      if (requestId === detailRequest.current) setDetailLoading(false);
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    detailRequest.current += 1;
    setSelectedId(null);
    setSelectedProduct(null);
    setDetailLoading(false);
    setDetailError('');
  }, []);

  async function handleUpdate(id, quantity) {
    setPendingId(id);
    setCartError('');
    try {
      const data = await updateCartItem(id, quantity);
      applyCart(data.cart);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setPendingId(null);
    }
  }

  async function handleRemove(id) {
    setPendingId(id);
    setCartError('');
    try {
      const data = await removeCartItem(id);
      applyCart(data.cart);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setPendingId(null);
    }
  }

  async function handleClearCart() {
    setClearing(true);
    setCartError('');
    try {
      const data = await clearCart();
      applyCart(data.cart);
      showToast('success', 'Cart cleared.');
    } catch (error) {
      setCartError(error.message);
    } finally {
      setClearing(false);
    }
  }

  const cartQuantityById = {};
  for (const item of cart.items) cartQuantityById[item.id] = item.quantity;

  return (
    <div className="app">
      <Header totalQuantity={summary.totalQuantity} onOpenCart={() => setCartOpen(true)} />

      <main className="main">
        <section className="hero" aria-labelledby="page-title">
          <p className="eyebrow">React + Express demo shop</p>
          <h1 id="page-title">Find something you like.</h1>
          <p className="hero-text">
            Browse products, search by name, and keep your cart in sync with the server.
          </p>
        </section>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={handleSearch}
          onClear={handleClearSearch}
          loading={productsLoading}
        />

        <ProductList
          products={products}
          loading={productsLoading}
          error={productsError}
          activeQuery={activeQuery}
          cartQuantityById={cartQuantityById}
          addingId={addingId}
          onAdd={handleAdd}
          onSelect={handleSelectProduct}
          onRetry={() => loadProducts(query)}
          onResetSearch={handleClearSearch}
        />
      </main>

      <ProductModal
        product={selectedProduct}
        loading={detailLoading}
        error={detailError}
        inCart={selectedProduct ? cartQuantityById[selectedProduct.id] || 0 : 0}
        adding={selectedProduct ? addingId === selectedProduct.id : false}
        onClose={handleCloseModal}
        onAdd={handleAdd}
        onRetry={() => selectedId && handleSelectProduct(selectedId)}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        summary={summary}
        error={cartError}
        pendingId={pendingId}
        clearing={clearing}
        onClose={() => setCartOpen(false)}
        onUpdate={handleUpdate}
        onRemove={handleRemove}
        onClear={handleClearCart}
      />

      {/* The drawer covers the screen on phones, so do not stack a toast on top of it. */}
      <Toast toast={cartOpen ? null : toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
