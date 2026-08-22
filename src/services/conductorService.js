import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

export const listarConductores = async () => {
  try {
    const response = await api.get("/conductores");
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const obtenerConductorPorId = async (id) => {
  try {
    const response = await api.get(`${"/conductores"}/${id}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const crearConductor = async (data) => {
  try {
    const response = await api.post("/conductores", data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const actualizarConductor = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/conductores"}/${id}`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoConductor = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/conductores"}/${id}/estado`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};
