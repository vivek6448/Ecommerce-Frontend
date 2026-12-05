import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import "./index.css";
import App from "./App.jsx";
import { DataProvider } from "./context/DataContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

// ClerkProvider is imported statically on purpose: every page renders auth UI,
// so lazy-loading it only delayed the first render behind an extra request.
// A static import lets Vite modulepreload its chunk in parallel with the entry.
createRoot(document.getElementById("root")).render(
  <CartProvider>
    <DataProvider>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <App />
      </ClerkProvider>
    </DataProvider>
  </CartProvider>
);
