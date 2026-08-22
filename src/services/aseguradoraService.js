import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

export const listarAseguradoras = async () => {
  try {
    const response = await api.get("/aseguradoras");
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const obtenerAseguradoraPorId = async (id) => {
  try {
    const response = await api.get(`${"/aseguradoras"}/${id}`);
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const crearAseguradora = async (data) => {
  try {
    const response = await api.post("/aseguradoras", data);
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const actualizarAseguradora = async (id, data) => {
  try {
    const response = await api.patch(`${"/aseguradoras"}/${id}`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoAseguradora = async (id, data) => {
  try {
    const response = await api.patch(`${"/aseguradoras"}/${id}/estado`, data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};