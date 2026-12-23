// All requests go to the Express backend.
// In development, Vite forwards /products and /cart to http://localhost:4000.

async function request(path, { method = 'GET', body } = {}) {
  const options = { method, headers: {} };

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running on port 4000.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Some errors have no JSON body.
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}.`);
  }

  return data;
}

export function getProducts() {
  return request('/products');
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

export function getCart() {
  return request('/cart');
}

export function getCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', { method: 'POST', body: { productId, quantity } });
}

export function updateCartItem(productId, quantity) {
  return request(`/cart/${productId}`, { method: 'PUT', body: { quantity } });
}

export function removeCartItem(productId) {
  return request(`/cart/${productId}`, { method: 'DELETE' });
}

export function clearCart() {
  return request('/cart/', { method: 'DELETE' });
}
