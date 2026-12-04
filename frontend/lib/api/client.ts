import axios from "axios";
import { apagarToken, lerToken } from "./token";

export type RespostaApi<T> = {
  status: number;
  dados: T;
};

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
});

api.interceptors.request.use((config) => {
  const token = lerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = erro.config?.url?.includes("/auth/login");
    if (erro.response?.status === 401 && !ehLogin) {
      apagarToken();
      if (window.location.pathname !== "/login") {
        window.location.replace(`${window.location.origin}/login`);
      }
    }
    return Promise.reject(erro);
  },
);
