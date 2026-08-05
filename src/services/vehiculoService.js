import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/vehiculos";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
};

const getMultipartHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// 🔥 1. FUNCIÓN PARA LA TABLA (Paginación Inteligente)
export const listarVehiculosPaginados = async (pagina = 0, tamano = 50, busqueda = "", filtroEstado = "todos") => {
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

// 🔥 2. FUNCIÓN RESTAURADA PARA LOS MODALES (Selects)
export const listarVehiculos = async () => {
  try {
    // Llamamos al endpoint de activos pidiendo 1000 registros (suficiente para un Select)
    const response = await axios.get(`${API_URL}/activos?pagina=0&tamano=1000`, getAuthHeaders());
    
    // IMPORTANTE: Devolvemos SOLAMENTE el array "contenido". 
    // Así, los modales antiguos siguen recibiendo un array de vehículos y no se rompen.
    return response.data.data.contenido; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const obtenerVehiculoPorId = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, getAuthHeaders());
    return response.data.data; 
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const crearVehiculo = async (formData) => {
  try {
    const response = await axios.post(API_URL, formData, getMultipartHeaders());
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const actualizarVehiculo = async (id, formData) => {
  try {
    const response = await axios.patch(
      `${API_URL}/${id}`,
      formData,
      getMultipartHeaders(),
    );
    return response.data.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const cambiarEstadoVehiculo = async (id, data) => {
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