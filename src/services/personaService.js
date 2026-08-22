import api from '../api/axiosInstance';


const getAuthHeaders = () => {
  const token = localStorage.getItem("token"); // O como llames a tu token
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};

export const listarPersonas = async () => {
  const cached = sessionStorage.getItem('cache_personas_activos');
  if (cached && cached !== "undefined") {
    try {
      return JSON.parse(cached);
    } catch (e) {
      sessionStorage.removeItem('cache_personas_activos');
    }
  }
  const response = await api.get("/personas");
  const personas = response.data?.data || response.data;
  if (personas) sessionStorage.setItem('cache_personas_activos', JSON.stringify(personas));
  return personas;
};


export const obtenerPersonaPorId = async (id) => {
  const response = await api.get(`${"/personas"}/${id}`);
  return response.data?.data || response.data;
};

export const crearPersona = async (personaData) => {
  const response = await api.post("/personas", personaData);
  sessionStorage.removeItem('cache_personas_activos');
  return response.data?.data || response.data;
};

export const actualizarPersona = async (id, personaData) => {
  const response = await api.patch(
    `${"/personas"}/${id}`,
    personaData,
  );
  sessionStorage.removeItem('cache_personas_activos');
  return response.data?.data || response.data;
};

export const cambiarEstadoPersona = async (id, estadoData) => {
  const response = await api.patch(
    `${"/personas"}/${id}/estado`,
    estadoData,
  );
  sessionStorage.removeItem('cache_personas_activos');
  return response.data?.data || response.data;
};

// Servicio especial para consultar RENIEC
export const consultarReniec = async (dni, passwordConsulta) => {
  const response = await api.post(
    `${"/personas"}/reniec`,
    { dni, password_consulta: passwordConsulta },
  );
  return response.data?.data || response.data;
};
