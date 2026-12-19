// Guarda o que a pessoa digitou no registro enquanto a aba estiver aberta
const CHAVE = "caatinga_rascunho";

export function salvarRascunho(rascunho) {
  sessionStorage.setItem(CHAVE, JSON.stringify(rascunho));
}

export function lerRascunho() {
  return JSON.parse(sessionStorage.getItem(CHAVE));
}

export function apagarRascunho() {
  sessionStorage.removeItem(CHAVE);
}