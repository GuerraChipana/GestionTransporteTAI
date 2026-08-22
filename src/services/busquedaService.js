import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};


export const buscarPorPlaca = async (data) => {
  try {
    const response = await api.post(
      `${"/busquedas"}/por-placa`,
      data,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const buscarPorPadron = async (data) => {
  try {
    const response = await api.post(
      `${"/busquedas"}/por-padron`,
      data,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
