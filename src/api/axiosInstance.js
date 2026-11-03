import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Interceptor de Peticiones (Inyectar Token)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de Respuestas (Manejo Global de Errores)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Manejo de Errores 401 y 403 (Sesión / Permisos)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem("token");
      localStorage.removeItem("metodoLogin");
      sessionStorage.clear(); // Limpiamos el caché de sesión al expirar el token
      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    // 2. Manejo de Errores de Validación (400 Bad Request - DTOs)
    if (error.response && error.response.status === 400) {
      const data = error.response.data;
      
      // Si el backend devuelve validaciones de Spring Boot (@Valid)
      if (data.errors || data.errores) {
        const erroresList = data.errors || data.errores;
        
        // Formatear el objeto de errores a un mensaje legible
        let mensajeValidacion = "Por favor, revisa los siguientes campos:\n";
        
        if (Array.isArray(erroresList)) {
            // Formato de lista
            mensajeValidacion += erroresList.map(e => `• ${e.defaultMessage || e.mensaje || e}`).join("\n");
        } else if (typeof erroresList === "object") {
            // Formato de mapa (campo: mensaje)
            mensajeValidacion += Object.entries(erroresList)
              .map(([campo, msj]) => `• ${campo}: ${msj}`)
              .join("\n");
        }
        
        toast.error("Error de Validación", { 
            description: mensajeValidacion,
            duration: 6000 
        });
      } else if (data.message || data.mensaje) {
        // Mensaje de negocio general
        toast.error("Operación denegada", { 
            description: data.message || data.mensaje 
        });
      }
    } else if (error.response && error.response.status >= 500) {
        toast.error("Error del Servidor", { description: "Ocurrió un problema interno. Intenta más tarde." });
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default api;

