import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

export const listarAsociaciones = async () => {
  try {
    const response = await api.get("/asociaciones");
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const obtenerAsociacionPorId = async (id) => {
  try {
    const response = await api.get(`${"/asociaciones"}/${id}`);
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const crearAsociacion = async (data) => {
  try {
    const response = await api.post("/asociaciones", data);
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const actualizarAsociacion = async (id, data) => {
  try {
    const response = await api.patch(`${"/asociaciones"}/${id}`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoAsociacion = async (id, data) => {
  try {
    // Nota: El backend tiene el path "/{id}/estado", así que lo armamos de esta forma
    const response = await api.patch(`${"/asociaciones"}/${id}/estado`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};