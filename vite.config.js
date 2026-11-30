import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  // Required by Google OAuth popup flow during local development.
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    },
  },

  build: {
    // Do not publish source maps that make the original source easier to inspect.
    sourcemap: false,
    minify: "oxc",
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (
              id.includes("react") ||
              id.includes("react-router-dom") ||
              id.includes("react-dom")
            ) {
              return "vendor_react";
            }
            if (id.includes("axios") || id.includes("sonner")) {
              return "vendor_utils";
            }
            return "vendor";
          }
        },
      },
    },
    chunkSizeWarningLimit: 800,
  },
});