import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="rodape">
      <div className="container rodape-colunas">
        <div>
          <Logo claro />
          <p className="rodape-frase">
            Informação e participação para proteger o único bioma exclusivamente brasileiro.
          </p>
        </div>

        <nav aria-labelledby="rodape-plataforma">
          <h2 id="rodape-plataforma">Plataforma</h2>
          <ul>
            <li><Link to="/ocorrencias">Listar ocorrências</Link></li>
            <li><Link to="/mapa">Mapa interativo</Link></li>
            <li><Link to="/registrar">Registrar ocorrência</Link></li>
          </ul>
        </nav>

        <nav aria-labelledby="rodape-projeto">
          <h2 id="rodape-projeto">Projeto</h2>
          <ul>
            <li><Link to="/">Início</Link></li>
            <li><Link to="/educacao">Conteúdos educativos</Link></li>
          </ul>
        </nav>
      </div>

      <div className="container">
        <div className="rodape-final">
          <span>Projeto Integrador · IFRN Campus Pau dos Ferros</span>
          <span>© 2026 Caatinga em Alerta</span>
        </div>
      </div>
    </footer>
  );
}
