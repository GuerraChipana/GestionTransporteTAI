import api from "../api/axiosInstance";

export const listarSesiones = async () => {
  const response = await api.get("/sesiones");
  return response?.data?.data ?? response?.data ?? [];
};

export const revocarSesion = async (sessionId) => {
  return api.delete(`/sesiones/${encodeURIComponent(sessionId)}`);
};

export const revocarOtrasSesiones = async () => {
  return api.delete("/sesiones/otras");
};
