import { Router } from 'express';
import { getProductById } from '../dummyjson.js';
import * as cartStore from '../cartStore.js';

const router = Router();

function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseQuantity(value, { required = true } = {}) {
  if (value === undefined && !required) return 1;
  if (value === undefined || value === null || value === '') return null;
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) return null;
  return quantity;
}

// GET /cart/summary
// Must be defined before any /cart/:id route.
router.get('/summary', (req, res) => {
  res.json(cartStore.getSummary());
});

// GET /cart
router.get('/', (req, res) => {
  res.json(cartStore.getCart());
});

// POST /cart
// Body: { "productId": 1, "quantity": 2 } — "id" is also accepted. quantity defaults to 1.
router.post('/', async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const rawId = body.productId ?? body.id;
    const productId = parseId(rawId);
    if (productId === null) {
      return res.status(400).json({ error: '"productId" must be a positive number.' });
    }

    const quantity = parseQuantity(body.quantity, { required: false });
    if (quantity === null) {
      return res.status(400).json({ error: '"quantity" must be a whole number of 1 or more.' });
    }

    const product = await getProductById(productId);
    if (!product) {
      return res.status(404).json({ error: `Product ${productId} was not found.` });
    }

    const result = cartStore.addItem(product, quantity);
    if (result.error === 'NOT_ENOUGH_STOCK') {
      return res.status(409).json({
        error: `Only ${result.available} in stock for "${product.title}". You already have ${result.inCart} in the cart.`,
      });
    }

    res.status(201).json({ item: result.item, cart: cartStore.getCart() });
  } catch (error) {
    next(error);
  }
});

// PUT /cart/:id
// Body: { "quantity": 3 }
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'Cart item id must be a positive number.' });
    }

    const quantity = parseQuantity(req.body?.quantity);
    if (quantity === null) {
      return res.status(400).json({
        error: '"quantity" must be a whole number of 1 or more. Use DELETE /cart/:id to remove the item.',
      });
    }

    if (!cartStore.getItem(id)) {
      return res.status(404).json({ error: `Item ${id} is not in the cart.` });
    }

    const product = await getProductById(id);
    if (!product) {
      return res.status(404).json({ error: `Product ${id} was not found.` });
    }

    const result = cartStore.updateQuantity(product, quantity);
    if (result.error === 'NOT_IN_CART') {
      return res.status(404).json({ error: `Item ${id} is not in the cart.` });
    }
    if (result.error === 'NOT_ENOUGH_STOCK') {
      return res.status(409).json({
        error: `Only ${result.available} in stock for "${product.title}".`,
      });
    }

    res.json({ item: result.item, cart: cartStore.getCart() });
  } catch (error) {
    next(error);
  }
});

// DELETE /cart/:id
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Cart item id must be a positive number.' });
  }

  const removed = cartStore.removeItem(id);
  if (!removed) {
    return res.status(404).json({ error: `Item ${id} is not in the cart.` });
  }

  res.json({ removedId: id, cart: cartStore.getCart() });
});

// DELETE /cart  (also matches /cart/)
router.delete('/', (req, res) => {
  cartStore.clearCart();
  res.json({ message: 'Cart cleared.', cart: cartStore.getCart() });
});

export default router;
