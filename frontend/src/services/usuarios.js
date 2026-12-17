import api from "./api";

export async function buscarUsuarioLogado() {
  const { data } = await api.get("/usuarios/eu");
  return data;
}