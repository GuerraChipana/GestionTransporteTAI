import axios from "axios";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL;
const REFRESH_URL = `${API_URL}/auth/refresh`;
const api = axios.create({ baseURL: API_URL });
let refreshPromise = null;

const clearLocalSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("metodoLogin");
  localStorage.removeItem("sessionId");
  sessionStorage.clear();
};

const extractPayload = (response) => response?.data?.data ?? response?.data ?? response ?? {};

const notificarCambioEnModulos = (response) => {
  const method = response?.config?.method?.toLowerCase();
  const url = response?.config?.url ?? "";
  const esMutacion = ["post", "put", "patch", "delete"].includes(method);
  const esModuloAnalitico = /\/(vehiculos|personas|conductores|asociaciones|empadronamientos|tucs|aseguradoras|vehiculos-seguros)(\/|$)/i.test(url);

  if (esMutacion && esModuloAnalitico && typeof window !== "undefined") {
    window.dispatchEvent(new Event("tai:dashboard-cache-invalidate"));
  }
};

const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) throw new Error("No existe refresh token");

  // Instancia independiente: evita que la renovación vuelva a entrar al interceptor.
  const response = await axios.post(REFRESH_URL, { refreshToken });
  const payload = extractPayload(response);
  const accessToken = payload.token ?? payload.accessToken;
  const rotatedRefreshToken = payload.refreshToken;

  if (!accessToken || !rotatedRefreshToken) {
    throw new Error("Respuesta de renovación inválida");
  }

  localStorage.setItem("token", accessToken);
  localStorage.setItem("refreshToken", rotatedRefreshToken);
  return accessToken;
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Renueva una sola vez ante 401. Las peticiones concurrentes comparten el refresh.
api.interceptors.response.use(
  (response) => {\n    notificarCambioEnModulos(response);\n    return response;\n  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url ?? "";
    const isAuthEndpoint = /\/auth\/(login|google|refresh)/i.test(url);

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const newToken = await refreshPromise;
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearLocalSession();
        toast.error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        if (window.location.pathname !== "/administracion-login") {
          window.location.replace("/administracion-login");
        }
        return Promise.reject(refreshError);
      }
    }

    if (status === 400) {
      const data = error.response.data;
      const errors = data.errors || data.errores;
      if (errors) {
        const message = Array.isArray(errors)
          ? errors.map((item) => item.defaultMessage || item.mensaje || item).join("\n")
          : Object.entries(errors).map(([field, value]) => `${field}: ${value}`).join("\n");
        toast.error("Error de validación", { description: message, duration: 6000 });
      } else if (data.message || data.mensaje) {
        toast.error("Operación denegada", { description: data.message || data.mensaje });
      }
    } else if (status >= 500) {
      toast.error("Error del servidor", {
        description: "Ocurrió un problema interno. Intenta más tarde.",
      });
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default api;
