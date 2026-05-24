import axios from "axios";
import { useUserStore } from "./store";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000",
});

api.interceptors.request.use((config) => {
  config.headers["X-User-Id"] = useUserStore.getState().userId;
  return config;
});

export default api;
