import api from "../api/axiosInstance";

const BASE = "/usuarios/2fa";
const payload = (response) => response.data?.data ?? response.data;

export const obtenerEstado2FA = async () => payload(await api.get(`${BASE}/estado`));

export const iniciar2FA = async () => payload(await api.post(`${BASE}/setup`));

export const activar2FA = async (codigo) =>
  payload(await api.post(`${BASE}/activar`, { codigo }));

export const regenerarCodigos2FA = async (codigo) =>
  payload(await api.post(`${BASE}/regenerar-codigos`, { codigo }));

export const desactivar2FA = async ({ password, codigo }) => {
  // El backend responde 401 si la contraseña/código no coincide. Consultamos el estado
  // primero (renueva el token si venció) y evitamos que ese 401 dispare un reintento,
  // que gastaría dos intentos del límite.
  await obtenerEstado2FA();
  await api.post(`${BASE}/desactivar`, { password, codigo }, { _retry: true });
};