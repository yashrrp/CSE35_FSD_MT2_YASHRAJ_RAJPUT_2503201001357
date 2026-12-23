// Product source: https://dummyjson.com/products
// The React app never calls dummyjson.com. Only this server does.

const BASE_URL = process.env.DUMMYJSON_BASE_URL || 'https://dummyjson.com';
const CACHE_TTL_MS = 5 * 60 * 1000;

let productsCache = { data: null, time: 0 };

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Product source responded with status ${response.status}`);
  }

  return response.json();
}

// Keep only the fields the shop needs.
function shapeProduct(product) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: product.price,
    discountPercentage: product.discountPercentage,
    rating: product.rating,
    stock: product.stock,
    brand: product.brand || null,
    category: product.category,
    thumbnail: product.thumbnail,
  };
}

async function fetchAllProducts() {
  // limit=0 returns every product in one response.
  const data = await request('/products?limit=0&select=id,title,description,price,discountPercentage,rating,stock,brand,category,thumbnail');
  if (!data || !Array.isArray(data.products)) {
    throw new Error('Product source returned an invalid product list');
  }
  return data.products.map(shapeProduct);
}

export async function getAllProducts() {
  const now = Date.now();
  if (productsCache.data && now - productsCache.time < CACHE_TTL_MS) {
    return productsCache.data;
  }

  const products = await fetchAllProducts();
  productsCache = { data: products, time: now };
  return products;
}

export async function getProductById(id) {
  // Read from the cached list first, so the shop uses one product source call.
  try {
    const products = await getAllProducts();
    const match = products.find((product) => product.id === id);
    if (match) return match;
  } catch {
    // If the list call fails, try the single product endpoint below.
  }

  const product = await request(`/products/${id}`);
  return product ? shapeProduct(product) : null;
}

export async function searchProducts(query) {
  const products = await getAllProducts();
  const needle = query.trim().toLowerCase();

  if (!needle) return products;

  return products.filter((product) => {
    const haystack = [product.title, product.description, product.category, product.brand]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}
