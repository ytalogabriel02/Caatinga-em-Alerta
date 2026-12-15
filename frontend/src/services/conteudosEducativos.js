import api from "./api";

export async function listarConteudosEducativos() {
  return (await api.get("/conteudos-educativos")).data;
}

export async function listarTrilhasAprendizagem() {
  return (await api.get("/trilhas-aprendizagem")).data;
}