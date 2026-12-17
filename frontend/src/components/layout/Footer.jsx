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
            Monitoramento e conscientização sobre queimadas e desmatamento no Alto Oeste Potiguar.
          </p>
        </div>

        <nav aria-labelledby="rodape-navegue">
          <h2 id="rodape-navegue">Navegue</h2>
          <ul>
            <li><Link to="/mapa">Mapa de ocorrências</Link></li>
            <li><Link to="/educacao">Conteúdos educativos</Link></li>
            <li><Link to="/registrar">Fazer denúncia</Link></li>
          </ul>
        </nav>

        <nav aria-labelledby="rodape-projeto">
          <h2 id="rodape-projeto">O projeto</h2>
          <ul>
            <li><Link to="/educacao">Sobre a Caatinga</Link></li>
            <li><a href="/#sobre">Nossa iniciativa</a></li>
            <li><Link to="/ocorrencias">Ocorrências registradas</Link></li>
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