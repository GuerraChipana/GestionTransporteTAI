import api from '../api/axiosInstance';


// Interceptor/Helper para headers limpios
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

export const listarUsuarios = async () => {
  try {
    const response = await api.get("/usuarios");
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const obtenerUsuarioPorId = async (id) => {
  try {
    const response = await api.get(`${"/usuarios"}/${id}`);
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const crearUsuario = async (data) => {
  try {
    const response = await api.post("/usuarios", data);
    return response.data?.data || response.data; } catch (error) {
    throw error;
  }
};

export const actualizarUsuario = async (id, data) => {
  try {
    const response = await api.patch(`${"/usuarios"}/${id}`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoUsuario = async (id, data) => {
  try {
    const response = await api.patch(`${"/usuarios"}/cambiar-estado/${id}`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarCredenciales = async (data) => {
  try {
    const response = await api.patch(`${"/usuarios"}/cambio-credencial`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};