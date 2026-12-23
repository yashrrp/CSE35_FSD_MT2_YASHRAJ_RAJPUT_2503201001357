# Responsive Shopping Cart — React + Express

A small shop with a React (Vite) frontend and an Express backend. Product data comes from
`https://dummyjson.com/products`. The React app talks **only** to the Express backend; only
the backend calls dummyjson.com.

## Folder layout

```
shopping-cart-app/
├── backend/                     Express API (port 4000)
│   ├── package.json
│   └── src/
│       ├── index.js             App setup, error handling, server start
│       ├── dummyjson.js         Product source client + cache
│       ├── cartStore.js         In-memory cart
│       └── routes/
│           ├── products.js      /products routes
│           └── cart.js          /cart routes
├── frontend/                    React app (Vite, port 3004)
│   ├── package.json
│   ├── vite.config.js           Dev proxy: /products and /cart -> Express
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              State and API calls
│       ├── api.js               Fetch wrapper (backend only)
│       ├── utils.js             Price formatter
│       ├── styles.css           Responsive styles
│       └── components/
│           ├── Header.jsx
│           ├── SearchBar.jsx
│           ├── ProductList.jsx
│           ├── ProductCard.jsx
│           ├── ProductModal.jsx
│           ├── CartDrawer.jsx
│           ├── CartItem.jsx
│           └── Toast.jsx
├── README.md
└── .gitignore
```

## Requirements

- Node.js 18 or newer (Node 24 was used for testing)
- npm

## Run the app

Open two terminals.

**Terminal 1 — backend**

```bash
cd backend
npm install
npm start
# Shopping cart API is running on http://localhost:4000
```

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev
# Open the URL printed by Vite (http://localhost:3004)
```

The Vite dev server forwards `/products` and `/cart` to `http://localhost:4000`, so the
browser uses one origin and the React code has no dummyjson URL in it.

To use a different backend address, start Vite with `API_TARGET=http://localhost:5000 npm run dev`.
To use a different frontend port, set `PORT` (for example `PORT=5173 npm run dev`).
To open the dev server through a tunnel or proxy hostname, add that hostname to `ALLOWED_HOSTS`
(for example `ALLOWED_HOSTS=shop.example.com npm run dev`). Vite rejects other unknown hostnames.

## Production build (optional)

```bash
cd frontend
npm run build      # output in frontend/dist
npm run preview    # serves the build; start the backend first
```

`vite preview` does not use the dev proxy. To serve the build and API from one place, put a
reverse proxy in front of both, or add a proxy in your hosting setup for `/products` and `/cart`.

## Backend API

Base URL: `http://localhost:4000`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get one product by id |
| GET | `/products/search?q=phone` | Search products |
| POST | `/cart` | Add an item |
| GET | `/cart` | Show the cart |
| PUT | `/cart/:id` | Update item quantity |
| DELETE | `/cart/:id` | Delete one item |
| DELETE | `/cart/` | Delete the whole cart |
| GET | `/cart/summary` | Cart summary |

### Request and response shapes

`GET /products`

```json
{ "products": [ { "id": 1, "title": "Essence Mascara Lash Princess", "price": 9.99, "stock": 99 } ], "total": 194 }
```

`GET /products/:id` returns one product object. Returns `404` when the product does not exist and
`400` when the id is not a positive number.

`GET /products/search?q=phone` returns `{ "products": [...], "total": 5, "query": "phone" }`.
Returns `400` when `q` is missing or empty. Search matches title, description, category, and brand
without regard to letter case.

`POST /cart`

```json
{ "productId": 1, "quantity": 2 }
```

`quantity` is optional and defaults to `1`. Returns `201`:

```json
{
  "item": { "id": 1, "title": "...", "price": 9.99, "quantity": 2, "lineTotal": 19.98 },
  "cart": { "items": [], "distinctItems": 1, "totalQuantity": 2, "subtotal": 19.98, "total": 19.98 }
}
```

Errors: `400` bad id or quantity, `404` product not found, `409` quantity is more than stock.
Adding a product that is already in the cart adds to its quantity.

`GET /cart`

```json
{ "items": [], "distinctItems": 0, "totalQuantity": 0, "subtotal": 0, "total": 0 }
```

Each item has `id`, `title`, `price`, `thumbnail`, `category`, `stock`, `quantity`, and `lineTotal`.

`PUT /cart/:id`

```json
{ "quantity": 3 }
```

Returns `{ "item": ..., "cart": ... }`. Errors: `400` quantity is not a whole number of 1 or more,
`404` item not in cart or product not found, `409` quantity is more than stock. To remove an item,
use `DELETE /cart/:id`.

`DELETE /cart/:id` returns `{ "removedId": 1, "cart": ... }`. Returns `404` when the item is not in the cart.

`DELETE /cart/` clears the cart and returns `{ "message": "Cart cleared.", "cart": ... }`.

`GET /cart/summary`

```json
{ "distinctItems": 2, "totalQuantity": 5, "subtotal": 59.95, "total": 59.95 }
```

`distinctItems` is the number of different products. `totalQuantity` is the sum of all quantities.
`subtotal` (and `total`) is the sum of all line totals. No tax or shipping is added.

All errors use `{ "error": "message" }`. If dummyjson.com cannot be reached, the API returns `502`
with a clear message.

### Notes

- The cart is kept in server memory. Restarting the server clears it. It is one shared cart for
  this demo and has no login.
- The product list is cached in server memory for 5 minutes.
- Product source: `https://dummyjson.com/products`. You can change it with the `DUMMYJSON_BASE_URL`
  environment variable.

## Quick API test with curl

```bash
curl http://localhost:4000/products/1
curl "http://localhost:4000/products/search?q=phone"
curl -X POST http://localhost:4000/cart -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'
curl http://localhost:4000/cart
curl http://localhost:4000/cart/summary
curl -X PUT http://localhost:4000/cart/1 -H "Content-Type: application/json" -d '{"quantity":3}'
curl -X DELETE http://localhost:4000/cart/1
curl -X DELETE http://localhost:4000/cart/
```

## How it works — step by step

1. **Start the backend.** `backend/src/index.js` creates an Express app, enables CORS and JSON
   bodies, and mounts the product routes at `/products` and the cart routes at `/cart`.
2. **Products come from dummyjson.** `backend/src/dummyjson.js` calls
   `https://dummyjson.com/products?limit=0`, keeps the needed fields, and caches the list for
   5 minutes. Search filters this cached list by title, description, category, and brand.
3. **The cart lives on the server.** `backend/src/cartStore.js` keeps a `Map` of cart items keyed by
   product id. It checks stock, adds quantities for duplicate products, and calculates line totals,
   item count, total quantity, and subtotal.
4. **The browser loads the app.** `frontend/src/App.jsx` calls `GET /products` and `GET /cart` +
   `GET /cart/summary` when it starts. Vite forwards these paths to the Express server.
5. **The user searches.** `SearchBar` submits the text. `App` calls `GET /products/search?q=...`
   (or `GET /products` when the box is empty) and shows the result grid or an empty state.
6. **The user adds a product.** `POST /cart` stores the item. The app updates the cart, asks for a
   new summary, updates the header badge, and shows a short toast.
7. **The user opens the cart.** `Header` opens the `CartDrawer`. Each `CartItem` has minus/plus
   buttons (`PUT /cart/:id`), a remove button (`DELETE /cart/:id`), and a "Clear cart" button
   (`DELETE /cart/`). The drawer shows the summary from `GET /cart/summary`.
8. **Responsive layout.** The product grid uses `auto-fill` with a minimum card width, so it shows
   more columns on wide screens and one or two on phones. The cart is a full-height side drawer
   that takes the full width on small screens. Header, search bar, and summary rows wrap when
   space is tight.
9. **Errors are visible.** Failed requests show a message and a retry button for products, a red
   banner in the cart, or a red toast. Buttons disable while a request runs.

## Checked behaviors

The API endpoints were tested with curl against the running server (success cases and error cases).
The frontend build passed. In the browser, these flows were tried at desktop and phone widths:
load 194 products, search "phone" (23 results), empty search state, add to cart, open the cart,
increase quantity, remove one item, and clear the cart. No horizontal overflow was seen at
390 px width.
