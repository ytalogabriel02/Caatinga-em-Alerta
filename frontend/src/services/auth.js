import api, { TOKEN_KEY } from "./api";

export function salvarToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function obterToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function removerToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function login(email, senha) {
  // o backend espera form data (username/password), não JSON
  const dados = new URLSearchParams();
  dados.append("username", email);
  dados.append("password", senha);

  const { data } = await api.post("/usuarios/login", dados, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  salvarToken(data.access_token);
  return data;
}

export async function cadastrar({ nome_completo, email, senha, municipio_id }) {
  const { data } = await api.post("/usuarios", {
    nome_completo,
    email,
    senha,
    municipio_id: municipio_id ?? null,
  });
  return data;
}

export function logout() {
  removerToken();
}