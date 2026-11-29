import api from "../api/axiosInstance";

export const listarSesiones = async () => {
  const { data } = await api.get("/sesiones");
  return Array.isArray(data) ? data : (data?.data ?? data?.contenido ?? []);
};

export const cerrarSesion = async (sessionId) => {
  await api.delete(`/sesiones/${encodeURIComponent(sessionId)}`);
};

export const cerrarOtrasSesiones = async () => {
  await api.delete("/sesiones/otras");
};

export const cerrarSesionActual = async () => {
  await api.delete("/sesiones/actual");
};
