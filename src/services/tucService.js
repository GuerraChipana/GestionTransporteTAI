import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

// 🔥 NUEVA FUNCIÓN PARA LA TABLA (Paginación Inteligente)
export const listarTucsPaginados = async (pagina = 0, tamano = 50, busqueda = "", filtroEstado = "todos") => {
  try {
    let url = "/tucs";
    const params = new URLSearchParams({ pagina, tamano });

    if (busqueda.trim() !== "") {
      url = `${"/tucs"}/buscar`;
      params.append("termino", busqueda.trim());
    } else if (filtroEstado === "activos") {
      url = `${"/tucs"}/estado/1`;
    } else if (filtroEstado === "inactivos") {
      url = `${"/tucs"}/estado/0`;
    }

    const response = await api.get(`${url}?${params.toString()}`);
    return response.data?.data || response.data; // Devuelve el PaginaResponse completo
  } catch (error) {
    throw error;
  }
};

// 🔥 FUNCIÓN RESTAURADA PARA MODALES O SELECTS
export const listarTucs = async () => {
  try {
    const response = await api.get(`${"/tucs"}/activos?pagina=0&tamano=1000`);
    const resData = response.data?.data || response.data;
    return resData.contenido || resData; // Devolvemos solo el arreglo para no romper compatibilidad
  } catch (error) {
    throw error;
  }
};

export const obtenerTucPorId = async (id) => {
  try {
    const response = await api.get(`${"/tucs"}/${id}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const crearTuc = async (data) => {
  try {
    const response = await api.post("/tucs", data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const actualizarTuc = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/tucs"}/${id}`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoTuc = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/tucs"}/${id}/estado`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};