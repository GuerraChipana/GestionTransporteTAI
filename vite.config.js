import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  
  // 🔥 AQUÍ AGREGAMOS EL BLOQUE SERVER PARA GOOGLE AUTH
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups'
    }
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Si el código viene de librerías instaladas (node_modules)
          if (id.includes("node_modules")) {
            // Separa React y React Router en un archivo propio
            if (
              id.includes("react") ||
              id.includes("react-router-dom") ||
              id.includes("react-dom")
            ) {
              return "vendor_react";
            }
            // Separa Axios, Sonner u otras utilidades en otro
            if (id.includes("axios") || id.includes("sonner")) {
              return "vendor_utils";
            }
            // Todo el resto de librerías va a un archivo general
            return "vendor";
          }
        },
      },
    },
    // Subimos un poquito el límite de la advertencia a 800kb por si acaso
    chunkSizeWarningLimit: 800,
  },
});