import axios from "axios";

export const TOKEN_KEY = "caatinga_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Se a API recusar o token (401), a sessão venceu: apaga o token e avisa o AuthContext
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const foiNoLogin = erro.config?.url === "/usuarios/login"; // lá, 401 é senha errada
    if (erro.response?.status === 401 && !foiNoLogin) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("sessao-expirada"));
    }
    return Promise.reject(erro);
  },
);

export default api;