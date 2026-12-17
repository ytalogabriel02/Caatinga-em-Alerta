import api from "./api";

export async function listarMunicipios() {
  return (await api.get("/municipios")).data;
}

export async function listarTiposOcorrencia() {
  return (await api.get("/tipos-ocorrencia")).data;
}

export async function listarStatusOcorrencia() {
  return (await api.get("/status-ocorrencia")).data;
}