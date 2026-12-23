// In-memory cart. One cart for this demo app.
// Each item stores a snapshot of the product fields the cart needs.

const items = new Map();

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function toCartItem(product, quantity) {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    thumbnail: product.thumbnail,
    category: product.category,
    stock: product.stock,
    quantity,
    lineTotal: roundMoney(product.price * quantity),
  };
}

export function getItems() {
  return Array.from(items.values()).map((item) => ({
    ...item,
    lineTotal: roundMoney(item.price * item.quantity),
  }));
}

export function getItem(id) {
  const item = items.get(id);
  if (!item) return null;
  return { ...item, lineTotal: roundMoney(item.price * item.quantity) };
}

export function addItem(product, quantity) {
  const existing = items.get(product.id);
  const nextQuantity = (existing ? existing.quantity : 0) + quantity;

  if (nextQuantity > product.stock) {
    return { error: 'NOT_ENOUGH_STOCK', available: product.stock, inCart: existing ? existing.quantity : 0 };
  }

  items.set(product.id, toCartItem(product, nextQuantity));
  return { item: getItem(product.id) };
}

export function updateQuantity(product, quantity) {
  const existing = items.get(product.id);
  if (!existing) return { error: 'NOT_IN_CART' };

  if (quantity > product.stock) {
    return { error: 'NOT_ENOUGH_STOCK', available: product.stock };
  }

  items.set(product.id, toCartItem(product, quantity));
  return { item: getItem(product.id) };
}

export function removeItem(id) {
  return items.delete(id);
}

export function clearCart() {
  items.clear();
}

export function getSummary() {
  const list = getItems();
  const totalQuantity = list.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundMoney(list.reduce((sum, item) => sum + item.lineTotal, 0));

  return {
    distinctItems: list.length,
    totalQuantity,
    subtotal,
    total: subtotal,
  };
}

export function getCart() {
  return {
    items: getItems(),
    ...getSummary(),
  };
}
