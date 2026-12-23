import { Router } from 'express';
import { getAllProducts, getProductById, searchProducts } from '../dummyjson.js';

const router = Router();

function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// GET /products/search?q=phone
// Must be defined before /products/:id so "search" is not read as an id.
router.get('/search', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';

    if (!q.trim()) {
      return res.status(400).json({ error: 'Query parameter "q" is required.' });
    }

    const products = await searchProducts(q);
    res.json({ products, total: products.length, query: q.trim() });
  } catch (error) {
    next(error);
  }
});

// GET /products
router.get('/', async (req, res, next) => {
  try {
    const products = await getAllProducts();
    res.json({ products, total: products.length });
  } catch (error) {
    next(error);
  }
});

// GET /products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'Product id must be a positive number.' });
    }

    const product = await getProductById(id);
    if (!product) {
      return res.status(404).json({ error: `Product ${id} was not found.` });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

export default router;
