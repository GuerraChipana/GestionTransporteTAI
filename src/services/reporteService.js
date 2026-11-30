import api from '../api/axiosInstance';

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const obtenerDashboard = async () => {
  const response = await api.get("/reportes/dashboard");
  return response.data;
};

export const obtenerDashboardAnalitico = async () => {
  const response = await api.get("/reportes/dashboard/analitico");
  return response.data;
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
