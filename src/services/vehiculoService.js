import api from '../api/axiosInstance';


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

// Limpia todo caché relacionado con vehículos
const clearVehiculoCache = () => {
  const keysToRemove = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (key && key.startsWith('cache_vehiculos')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => sessionStorage.removeItem(key));
};

// 🔥 1. FUNCIÓN PARA LA TABLA (Paginación Inteligente)
export const listarVehiculosPaginados = async (pagina = 0, tamano = 50, busqueda = "", filtroEstado = "todos") => {
  try {
    const cacheKey = `cache_vehiculos_pag_${pagina}_${tamano}_${busqueda}_${filtroEstado}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached && cached !== "undefined") {
      try {
        return JSON.parse(cached);
      } catch (e) {
        sessionStorage.removeItem(cacheKey);
      }
    }

    let url = "/vehiculos";
    const params = new URLSearchParams({ pagina, tamano });

    if (busqueda.trim() !== "") {
      url = `${"/vehiculos"}/buscar`;
      params.append("termino", busqueda.trim());
    } else if (filtroEstado === "activos") {
      url = `${"/vehiculos"}/estado/1`;
    } else if (filtroEstado === "inactivos") {
      url = `${"/vehiculos"}/estado/0`;
    }

    const response = await api.get(`${url}?${params.toString()}`);
    const data = response.data?.data || response.data; // Devuelve el PaginaResponse completo
    if (data) {
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
    }
    return data;
  } catch (error) {
    throw error;
  }
};

// 🔥 2. FUNCIÓN RESTAURADA PARA LOS MODALES (Selects)
export const listarVehiculos = async () => {
  try {
    const cacheKey = 'cache_vehiculos_activos_select';
    const cached = sessionStorage.getItem(cacheKey);
    if (cached && cached !== "undefined") {
      try {
        return JSON.parse(cached);
      } catch (e) {
        sessionStorage.removeItem(cacheKey);
      }
    }

    // Llamamos al endpoint de activos pidiendo 1000 registros (suficiente para un Select)
    const response = await api.get(`${"/vehiculos"}/activos?pagina=0&tamano=1000`);
    
    // IMPORTANTE: Devolvemos SOLAMENTE el array "contenido". 
    // Así, los modales antiguos siguen recibiendo un array de vehículos y no se rompen.
    const resData = response.data?.data || response.data;
    const data = resData.contenido || resData;
    
    if (data) {
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const obtenerVehiculoPorId = async (id) => {
  try {
    const response = await api.get(`${"/vehiculos"}/${id}`);
    return response.data?.data || response.data; 
  } catch (error) {
    throw error;
  }
};

export const crearVehiculo = async (formData) => {
  try {
    const response = await api.post("/vehiculos", formData);
    clearVehiculoCache();
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const actualizarVehiculo = async (id, formData) => {
  try {
    const response = await api.patch(
      `${"/vehiculos"}/${id}`,
      formData,
    );
    clearVehiculoCache();
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

export const cambiarEstadoVehiculo = async (id, data) => {
  try {
    const response = await api.patch(
      `${"/vehiculos"}/${id}/estado`,
      data,
    );
    clearVehiculoCache();
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};