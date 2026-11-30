import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'\nimport './utils/responsiveTables.js'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'

import axios from 'axios'
import { toast } from 'sonner'

// Import of Provider of Google
import { GoogleOAuthProvider } from '@react-oauth/google'

// --- CONFIGURACIÓN GLOBAL DE ERRORES (INTERCEPTOR) ---
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const mensajeError =
      error.response?.data?.data?.message ||
      error.response?.data?.message ||
      "Ocurrió un error inesperado al conectar con el servidor.";

    toast.error("Acción denegada", {
      description: mensajeError,
      duration: 5000,
    });

    return Promise.reject(error);
  }
);
// -----------------------------------------------------

//  Client ID desde el archivo .env
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      {/* Envolvemos la App con el Provider */}
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <App />
      </GoogleOAuthProvider>
    </ThemeProvider>
  </StrictMode>,
)