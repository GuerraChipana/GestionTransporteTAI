import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/auth";

export const Login = async (data) => {
  try {
    const response = await axios.post(`${API_URL}/login`, data);
    return response;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const LoginGoogle = async (data) => {
  try {
    // Reutilizamos la constante API_URL
    const response = await axios.post(`${API_URL}/google`, data);
    return response;
  } catch (error) {
    throw error.response?.data || error;
  }
};