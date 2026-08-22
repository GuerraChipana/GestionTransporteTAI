import api from '../api/axiosInstance';

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

// 🔥 NUEVA FUNCIÓN PARA LA TABLA (Paginación Inteligente)
export const listarVehiculosSegurosPaginados = async (pagina = 0, tamano = 50, busqueda = "", filtroEstado = "todos") => {
  try {
    let url = "/vehiculos-seguros";
    const params = new URLSearchParams({ pagina, tamano });

    if (busqueda.trim() !== "") {
      url = `${"/vehiculos-seguros"}/buscar`;
      params.append("termino", busqueda.trim());
    } else if (filtroEstado === "activos") {
      url = `${"/vehiculos-seguros"}/estado/1`;
    } else if (filtroEstado === "inactivos") {
      url = `${"/vehiculos-seguros"}/estado/0`;
    }

    const response = await api.get(`${url}?${params.toString()}`);
    return response.data?.data || response.data; // Devuelve el PaginaResponse completo
  } catch (error) {
    throw error;
  }
};

// 🔥 FUNCIÓN RESTAURADA PARA LOS MODALES (Selects)
export const listarVehiculosSeguros = async () => {
  try {
    const response = await api.get(`${"/vehiculos-seguros"}/activos?pagina=0&tamano=1000`);
    // Devolvemos solo el arreglo para no romper selects
    const resData = response.data?.data || response.data;
    return resData.contenido || resData;
  } catch (error) {
    throw error;
  }
};

export const obtenerVehiculoSeguroPorId = async (id) => {
  try {
    const response = await api.get(`${"/vehiculos-seguros"}/${id}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const crearVehiculoSeguro = async (data) => {
  try {
    const response = await api.post("/vehiculos-seguros", data);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const actualizarVehiculoSeguro = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/vehiculos-seguros"}/${id}`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoVehiculoSeguro = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/vehiculos-seguros"}/${id}/estado`,
      data,
    );
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};