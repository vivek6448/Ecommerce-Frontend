import { Route, Routes, BrowserRouter } from "react-router-dom";
import { useCallback, useEffect, useState, lazy, Suspense } from "react";
import { ToastContainer } from "react-toastify";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { DarkGradientBg } from "./components/ui/elegant-dark-pattern";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/common/ErrorBoundary";
import Loader from "./components/common/Loader/Loader";
import Preloader from "./components/Preloader";
import { ROUTES } from "./routes/routeConfig";
import { pageLoaders, preloadPages } from "./routes/pageLoaders";
import { api } from "./lib/api";

const Home = lazy(pageLoaders.home);
const Products = lazy(pageLoaders.products);
const About = lazy(pageLoaders.about);
const Contact = lazy(pageLoaders.contact);
const Cart = lazy(pageLoaders.cart);
const SingleProduct = lazy(pageLoaders.singleProduct);
const CategoryProduct = lazy(pageLoaders.categoryProduct);
const NotFound = lazy(pageLoaders.notFound);

// Once the first page is up and the main thread is idle, fetch the other
// route chunks so later navigations render without a loading spinner.
function schedulePreload() {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(preloadPages, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(preloadPages, 2000);
  return () => window.clearTimeout(id);
}

const LOCATION_CACHE_KEY = "zaptro_location";
const PRELOADER_SEEN_KEY = "zaptro_preloader_seen";

function readSession(key) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

const App = () => {
  // The intro animation plays once per browser session, not on every reload.
  const [loaded, setLoaded] = useState(() => readSession(PRELOADER_SEEN_KEY) === "1");
  const [location, setLocation] = useState(() => {
    try {
      const cached = localStorage.getItem(LOCATION_CACHE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const handlePreloaderDone = useCallback(() => {
    setLoaded(true);
    try {
      sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
    } catch {
      // storage unavailable (private mode) — preloader will just show again
    }
  }, []);

  useEffect(() => schedulePreload(), []);

  // Geolocation is only requested on an explicit user action (navbar location
  // pill or the cart's "Detect Location" button) — never on page load, which
  // browsers and Lighthouse flag as a bad practice.
  const getLocation = useCallback(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const data = await api.reverseGeocode(latitude, longitude);
          setLocation(data);
          localStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(data));
        } catch {
          // reverse-geocode failed silently
        }
      },
      () => {
        // permission denied — location stays as it was
      }
    );
  }, []);

  return (
    <ErrorBoundary>
      {!loaded && <Preloader onDone={handlePreloaderDone} />}
      <BrowserRouter>
        <Navbar location={location} onDetectLocation={getLocation} />
        <DarkGradientBg>
          <main className="pt-16 sm:pt-[72px]">
            <Suspense fallback={<Loader fullscreen />}>
              <Routes>
                <Route path={ROUTES.HOME} element={<Home />} />
                <Route path={ROUTES.PRODUCTS} element={<Products />} />
                <Route path={ROUTES.PRODUCT_DETAIL} element={<SingleProduct />} />
                <Route path={ROUTES.ABOUT} element={<About />} />
                <Route path={ROUTES.CATEGORY} element={<CategoryProduct />} />
                <Route path={ROUTES.CONTACT} element={<Contact />} />
                <Route
                  path={ROUTES.CART}
                  element={<Cart location={location} getLocation={getLocation} />}
                />
                <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </DarkGradientBg>
        <ToastContainer position="top-right" autoClose={2000} />
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
