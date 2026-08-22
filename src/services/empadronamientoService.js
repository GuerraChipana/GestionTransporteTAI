import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

// 🔥 NUEVA FUNCIÓN PARA LA TABLA (Paginación Inteligente)
export const listarEmpadronamientosPaginados = async (pagina = 0, tamano = 50, busqueda = "", filtroEstado = "todos") => {
  try {
    let url = "/empadronamientos";
    const params = new URLSearchParams({ pagina, tamano });

    if (busqueda.trim() !== "") {
      url = `${"/empadronamientos"}/buscar`;
      params.append("termino", busqueda.trim());
    } else if (filtroEstado === "activos") {
      url = `${"/empadronamientos"}/estado/1`;
    } else if (filtroEstado === "inactivos") {
      url = `${"/empadronamientos"}/estado/0`;
    }

    const response = await api.get(`${url}?${params.toString()}`);
    return response.data?.data || response.data; // Devuelve el PaginaResponse completo
  } catch (error) {
    throw error;
  }
};

// 🔥 FUNCIÓN RESTAURADA PARA MODALES O SELECTS
export const listarEmpadronamientos = async () => {
  try {
    const response = await api.get(`${"/empadronamientos"}/activos?pagina=0&tamano=1000`);
    const resData = response.data?.data || response.data;
    return resData.contenido || resData; // Devolvemos solo el arreglo para no romper compatibilidad
  } catch (error) {
    throw error;
  }
};

export const obtenerEmpadronamientoPorId = async (id) => {
  try {
    const response = await api.get(`${"/empadronamientos"}/${id}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const crearEmpadronamiento = async (data) => {
  try {
    const response = await api.post("/empadronamientos", data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const actualizarEmpadronamiento = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/empadronamientos"}/${id}`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoEmpadronamiento = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/empadronamientos"}/${id}/estado`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};