import api from '../api/axiosInstance';

// Caché en memoria de esta pestaña: evita repetir solicitudes durante la navegación.
// El backend mantiene su propia caché compartida con la misma duración.
const CACHE_TTL_MS = 120 * 1000;
const dashboardCache = new Map();
const pendingRequests = new Map();

const obtenerConCache = async (key, request, forceRefresh = false) => {
  const cached = dashboardCache.get(key);
  if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  if (!forceRefresh && pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = request()
    .then((response) => {
      const data = response.data;
      dashboardCache.set(key, { data, timestamp: Date.now() });
      return data;
    })
    .finally(() => pendingRequests.delete(key));

  pendingRequests.set(key, promise);
  return promise;
};

export const invalidarCacheLocalDashboard = () => {
  dashboardCache.clear();
  pendingRequests.clear();
};

if (typeof window !== "undefined") {
  window.addEventListener("tai:dashboard-cache-invalidate", invalidarCacheLocalDashboard);
}

export const refrescarCacheDashboard = async () => {
  await api.post("/reportes/dashboard/cache/refresh");
  invalidarCacheLocalDashboard();
};

export const obtenerDashboard = ({ forceRefresh = false } = {}) =>
  obtenerConCache("resumen", () => api.get("/reportes/dashboard"), forceRefresh);

export const obtenerDashboardAnalitico = ({ forceRefresh = false } = {}) =>
  obtenerConCache("analitico", () => api.get("/reportes/dashboard/analitico"), forceRefresh);

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const descargarExcel = async (tipo) => {
  try {
    const response = await api.get(`/reportes/excel/${tipo}`, {
      ...getAuthHeaders(),
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Reporte_${tipo}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      const errorData = await error.response.data.text();
      console.error("Error del servidor:", errorData);
    }
    throw error;
  }
};
