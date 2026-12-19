import { useState, useEffect } from "react";
import { AuthContext } from "./authContexto";
import { obterToken, login as loginServico, logout as logoutServico } from "../services/auth";
import { buscarUsuarioLogado } from "../services/usuarios";
import { apagarRascunho } from "../utils/rascunho";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarUsuario() {
      if (obterToken()) {
        try {
          setUsuario(await buscarUsuarioLogado());
        } catch {
          setUsuario(null); // se o token venceu, o api.js já apagou
        }
      }
      setCarregando(false);
    }
    carregarUsuario();
  }, []);

  // o api.js avisa quando a sessão vence no meio do uso
  useEffect(() => {
    const aoExpirar = () => setUsuario(null);
    window.addEventListener("sessao-expirada", aoExpirar);
    return () => window.removeEventListener("sessao-expirada", aoExpirar);
  }, []);

  async function login(email, senha) {
    await loginServico(email, senha);
    setUsuario(await buscarUsuarioLogado());
  }

  function logout() {
    logoutServico();
    apagarRascunho(); // quem usar o computador depois não vê o texto
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, logado: !!usuario, carregando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}