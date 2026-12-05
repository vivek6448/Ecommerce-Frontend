// Dynamic imports for each route chunk. Shared by App (React.lazy) and by
// preloadPages(), so a preloaded chunk is the same module React.lazy resolves —
// navigation then renders instantly instead of waiting on the network.
export const pageLoaders = {
  home: () => import("../pages/Home"),
  products: () => import("../pages/Products"),
  about: () => import("../pages/About"),
  contact: () => import("../pages/Contact"),
  cart: () => import("../pages/Cart"),
  singleProduct: () => import("../pages/SingleProduct"),
  categoryProduct: () => import("../pages/CategoryProduct"),
  notFound: () => import("../components/common/NotFound"),
};

let preloaded = false;

export const preloadPages = () => {
  if (preloaded) return;
  preloaded = true;
  Object.values(pageLoaders).forEach((load) => load().catch(() => {}));
};
