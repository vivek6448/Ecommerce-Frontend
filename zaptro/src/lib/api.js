// Tiny fetch wrapper used instead of axios (saves ~14 KB gz in the entry chunk).
//
// GET responses are cached by URL as promises, which gives us:
//   - request de-duplication: two components asking at once share one request
//   - instant revisits: navigating back to a product/category doesn't refetch
// Failed requests are evicted so the next call retries.

const BASE_URL = "https://dummyjson.com";

// Only the fields the UI actually renders — cuts the 150-product payload
// from ~232 KB to ~55 KB (34 KB → 13 KB gzipped).
const PRODUCT_FIELDS = "title,price,thumbnail,category,brand,description,stock";

const cache = new Map();

export function getJSON(url, { cache: useCache = true } = {}) {
  if (useCache && cache.has(url)) return cache.get(url);

  const promise = fetch(url).then((res) => {
    if (!res.ok) throw new Error(`Request failed (${res.status}): ${url}`);
    return res.json();
  });

  if (useCache) {
    cache.set(url, promise);
    promise.catch(() => cache.delete(url));
  }
  return promise;
}

export const api = {
  allProducts: () =>
    getJSON(`${BASE_URL}/products?limit=150&select=${PRODUCT_FIELDS}`).then(
      (d) => d.products
    ),

  product: (id) => getJSON(`${BASE_URL}/products/${encodeURIComponent(id)}`),

  productsByCategory: (category) =>
    getJSON(
      `${BASE_URL}/products/category/${encodeURIComponent(category)}?select=${PRODUCT_FIELDS}`
    ).then((d) => d.products),

  reverseGeocode: (latitude, longitude) =>
    getJSON(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      { cache: false }
    ),
};
