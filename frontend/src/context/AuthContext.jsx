import { useState, useEffect } from "react";
import { AuthContext } from "./authContexto";
import { obterToken, login as loginServico, logout as logoutServico } from "../services/auth";
import { buscarUsuarioLogado } from "../services/usuarios";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarUsuario() {
      if (obterToken()) {
        try {
          setUsuario(await buscarUsuarioLogado());
        } catch (erro) {
          if (erro.response?.status === 401) logoutServico();
          setUsuario(null);
        }
      }
      setCarregando(false);
    }
    carregarUsuario();
  }, []);

  async function login(email, senha) {
    await loginServico(email, senha);
    setUsuario(await buscarUsuarioLogado());
  }

  function logout() {
    logoutServico();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, logado: !!usuario, carregando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}