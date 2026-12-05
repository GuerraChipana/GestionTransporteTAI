import axios from "axios";
import api from "../api/axiosInstance";

const API_URL = import.meta.env.VITE_API_URL + "/auth";

export const Login = async (data) => {
  try {
    return await axios.post(`${API_URL}/login`, data);
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const LoginGoogle = async (data) => {
  try {
    return await axios.post(`${API_URL}/google`, data);
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const ValidarLogin2FA = async (data) => {
  try {
    return await axios.post(`${API_URL}/2fa/validar-login`, data);
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const LogoutCurrentSession = async () => {
  try {
    return await api.delete("/sesiones/actual");
  } catch (error) {
    throw error.response?.data || error;
  }
};