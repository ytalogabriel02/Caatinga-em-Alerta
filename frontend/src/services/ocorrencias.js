import api from "./api";

export async function listarOcorrencias({ busca, tipo_id, status_id, municipio_id, pagina = 1, limite = 12 } = {}) {
  const { data } = await api.get("/ocorrencias", {
    params: { busca, tipo_id, status_id, municipio_id, pagina, limite },
  });
  return data;
}

export async function buscarResumoOcorrencias() {
  return (await api.get("/ocorrencias/resumo")).data;
}

export async function buscarOcorrencia(id) {
  return (await api.get(`/ocorrencias/${id}`)).data;
}

export async function criarOcorrencia(dados) {
  return (await api.post("/ocorrencias", dados)).data;
}

export async function editarOcorrencia(id, dados) {
  return (await api.put(`/ocorrencias/${id}`, dados)).data;
}

export async function excluirOcorrencia(id) {
  return (await api.delete(`/ocorrencias/${id}`)).data;
}

export async function listarFotos(id) {
  return (await api.get(`/ocorrencias/${id}/fotos`)).data;
}
export async function adicionarFoto(ocorrenciaId, url_imagem, ordem = 1) {
  return (await api.post(`/ocorrencias/${ocorrenciaId}/fotos`, { url_imagem, ordem })).data;
}