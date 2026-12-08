import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem("wazir_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && window.localStorage.getItem("wazir_access_token")) {
      window.localStorage.removeItem("wazir_access_token");
      window.dispatchEvent(new Event("wazir:session-expired"));
    }
    return Promise.reject(error);
  },
);

export const getErrorMessage = (error) => {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg).join(", ");
  return error?.message || "Something went wrong. Please try again.";
};

export default api;
