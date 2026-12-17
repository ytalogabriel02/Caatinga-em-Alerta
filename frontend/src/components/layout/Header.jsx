import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../common/Logo";
import Icone from "../common/Icone";
import "./Header.css";

const LINKS = [
  { para: "/", texto: "Início", fim: true },
  { para: "/mapa", texto: "Mapa interativo", icone: "mapa" },
  { para: "/ocorrencias", texto: "Ocorrências", icone: "pino" },
  { para: "/educacao", texto: "Educação", icone: "livro" },
];

export default function Header() {
  const { usuario, logado, logout } = useAuth();
  const [aberto, setAberto] = useState(false); // menu do celular

  const fechar = () => setAberto(false);

  return (
    <header>
      <div className="container cabecalho-topo">
        <Logo />

        <div className="cabecalho-conta">
          {logado ? (
            <>
              <span className="cabecalho-nome">{usuario.nome_completo}</span>
              <button type="button" className="botao botao-contorno" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <Link to="/login" className="botao botao-contorno">
              <Icone nome="usuario" tamanho={16} /> Entrar
            </Link>
          )}

          <Link to="/registrar" className="botao botao-destaque cabecalho-denuncia" aria-label="Fazer denúncia">
            <Icone nome="pino" tamanho={16} />
            <span className="cabecalho-denuncia-texto">Fazer denúncia</span>
          </Link>

          <button
            type="button"
            className="cabecalho-menu-botao"
            onClick={() => setAberto(!aberto)}
            aria-expanded={aberto}
            aria-label="Abrir menu"
          >
            <Icone nome={aberto ? "fechar" : "menu"} tamanho={24} />
          </button>
        </div>
      </div>

      <nav className={aberto ? "menu aberto" : "menu"} aria-label="Menu principal">
        <div className="container menu-links">
          {LINKS.map((link) => (
            <NavLink key={link.para} to={link.para} end={link.fim} onClick={fechar}>
              {link.icone && <Icone nome={link.icone} tamanho={15} />}
              {link.texto}
            </NavLink>
          ))}
          {logado && (
            <NavLink to="/perfil" onClick={fechar}>
              <Icone nome="usuario" tamanho={15} /> Meu perfil
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}