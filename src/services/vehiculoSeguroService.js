import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL + "/vehiculos-seguros";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

// 🔥 NUEVA FUNCIÓN PARA LA TABLA (Paginación Inteligente)
export const listarVehiculosSegurosPaginados = async (pagina = 0, tamano = 50, busqueda = "", filtroEstado = "todos") => {
  try {
    let url = API_URL;
    const params = new URLSearchParams({ pagina, tamano });

    if (busqueda.trim() !== "") {
      url = `${API_URL}/buscar`;
      params.append("termino", busqueda.trim());
    } else if (filtroEstado === "activos") {
      url = `${API_URL}/estado/1`;
    } else if (filtroEstado === "inactivos") {
      url = `${API_URL}/estado/0`;
    }

    const response = await axios.get(`${url}?${params.toString()}`, getAuthHeaders());
    return response.data.data; // Devuelve el PaginaResponse completo
  } catch (error) {
    throw error.response?.data || error;
  }
};

// 🔥 FUNCIÓN RESTAURADA PARA LOS MODALES (Selects)
export const listarVehiculosSeguros = async () => {
  try {
    const response = await axios.get(`${API_URL}/activos?pagina=0&tamano=1000`, getAuthHeaders());
    // Devolvemos solo el arreglo para no romper selects
    return response.data.data.contenido;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const obtenerVehiculoSeguroPorId = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, getAuthHeaders());
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const crearVehiculoSeguro = async (data) => {
  try {
    const response = await axios.post(API_URL, data, getAuthHeaders());
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const actualizarVehiculoSeguro = async (id, data) => {
  try {
    const response = await axios.patch(
      `${API_URL}/${id}`,
      data,
      getAuthHeaders(),
    );
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const cambiarEstadoVehiculoSeguro = async (id, data) => {
  try {
    const response = await axios.patch(
      `${API_URL}/${id}/estado`,
      data,
      getAuthHeaders(),
    );
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};