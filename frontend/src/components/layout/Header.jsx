import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Header() {
  const { usuario, logado, logout } = useAuth();

  return (
    <header>
      <Link to="/">Caatinga em Alerta</Link>
      <nav>
        <Link to="/ocorrencias">Ocorrências</Link>
        <Link to="/mapa">Mapa</Link>
        <Link to="/educacao">Educação</Link>
        {logado ? (
          <>
            <span>{usuario?.nome_completo}</span>
            <button onClick={logout}>Sair</button>
          </>
        ) : (
          <Link to="/login">Entrar</Link>
        )}
      </nav>
    </header>
  );
}