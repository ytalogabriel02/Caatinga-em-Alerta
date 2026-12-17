import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../common/Logo";
import "./Header.css";

const LINKS = [
  { para: "/ocorrencias", texto: "Ocorrências" },
  { para: "/mapa", texto: "Mapa interativo" },
  { para: "/educacao", texto: "Educação" },
  { para: "/registrar", texto: "Nova ocorrência" },
  { para: "/perfil", texto: "Meu perfil" },
];

export default function Header() {
  const { usuario, logado, logout } = useAuth();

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
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-1a7 7 0 0 1 14 0v1" />
              </svg>
              Entrar
            </Link>
          )}
        </div>
      </div>

      <nav className="menu" aria-label="Menu principal">
        <div className="container menu-links">
          {/* "end" evita que Início fique ativo em todas as páginas */}
          <NavLink to="/" end>Início</NavLink>
          {LINKS.map((link) => (
            <NavLink key={link.para} to={link.para}>
              {link.texto}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
