import express from 'express';
import cors from 'cors';
import productsRouter from './routes/products.js';
import cartRouter from './routes/cart.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({
    name: 'Shopping Cart API',
    status: 'ok',
    frontend: 'http://localhost:3004',
    endpoints: [
      'GET /health',
      'GET /products',
      'GET /products/:id',
      'GET /products/search?q=phone',
      'POST /cart',
      'GET /cart',
      'PUT /cart/:id',
      'DELETE /cart/:id',
      'DELETE /cart/',
      'GET /cart/summary',
    ],
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/products', productsRouter);
app.use('/cart', cartRouter);

// Unknown route
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} was not found.` });
});

// Invalid JSON body and other errors
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }

  console.error(error);
  res.status(502).json({ error: 'Could not get data from the product source. Try again later.' });
});

app.listen(PORT, () => {
  console.log(`Shopping cart API is running on http://localhost:${PORT}`);
});
