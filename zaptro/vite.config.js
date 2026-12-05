import { defineConfig } from "vite";
import { fileURLToPath } from "url";
import path from "path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Long-lived vendor chunks. Matching on the node_modules path (rather than the
// object form's entry names) catches every sub-entry, e.g. react-dom/client,
// which previously leaked into the app's entry chunk — so React was
// re-downloaded on every deploy instead of staying cached.
const VENDOR_CHUNKS = [
  ["vendor-react", /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/],
  ["vendor-clerk", /[\\/]node_modules[\\/]@clerk[\\/]/],
  ["vendor-gsap", /[\\/]node_modules[\\/]gsap[\\/]/],
  ["vendor-lottie", /[\\/]node_modules[\\/](lottie-react|lottie-web)[\\/]/],
];

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    // Bundle report only on `npm run analyze` — it used to be written into
    // every production build (dist/stats.html) and deployed with the site.
    mode === "analyze" &&
      visualizer({
        filename: "dist/stats.html",
        gzipSize: true,
        brotliSize: true,
        open: false,
      }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Rollup's shared CommonJS interop helpers (virtual "\0commonjsHelpers")
          // must live in the base vendor chunk. Left unassigned, Rollup put them
          // in vendor-clerk, so vendor-react imported vendor-clerk while
          // vendor-clerk imported vendor-react: a circular import that crashed
          // the app at startup (black screen) in production builds.
          if (id === "\0commonjsHelpers.js") {
            return "vendor-react";
          }
          for (const [name, pattern] of VENDOR_CHUNKS) {
            if (pattern.test(id)) return name;
          }
        },
      },
    },
  },
}));
