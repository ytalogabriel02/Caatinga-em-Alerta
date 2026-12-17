import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarConteudosEducativos } from "../../services/conteudosEducativos";
import { buscarResumoOcorrencias } from "../../services/ocorrencias";
import { rotuloCategoria } from "../Educacao/categorias";
import "./Inicio.css";

// Números de contexto, com as fontes citadas no Projeto Integrador.
const SINAIS = [
  { valor: "9.135", texto: "hectares de vegetação nativa desmatados no RN em 2023" },
  { valor: "+161%", texto: "de aumento do desmatamento em relação a 2022" },
  { valor: "≈90%", texto: "das queimadas na região teriam origem humana (estimativa citada em estudo)" },
];

export default function Inicio() {
  const [destaques, setDestaques] = useState([]);
  const [erroConteudos, setErroConteudos] = useState(false);
  const [resumo, setResumo] = useState(null);

  useEffect(() => {
    // Cada busca é independente: se uma falhar, a outra continua funcionando.
    listarConteudosEducativos()
      .then((lista) => setDestaques(lista.slice(0, 3)))
      .catch(() => setErroConteudos(true));

    buscarResumoOcorrencias()
      .then(setResumo)
      .catch(() => setResumo(null));
  }, []);

  return (
    <div className="inicio">
      <section className="inicio-hero">
        <p className="inicio-selo">Monitoramento colaborativo</p>
        <h1>
          A Caatinga pede <em>atenção.</em>
        </h1>
        <p className="inicio-hero-texto">
          Informação, tecnologia e participação comunitária para proteger o único bioma
          exclusivamente brasileiro, no Alto Oeste Potiguar.
        </p>
        <div className="inicio-botoes">
          <Link to="/registrar" className="inicio-botao inicio-botao-destaque">
            Registrar ocorrência
          </Link>
          <Link to="/mapa" className="inicio-botao inicio-botao-claro">
            Explorar o mapa
          </Link>
        </div>
      </section>

      <section className="inicio-secao">
        <h2>Os sinais já estão diante de nós</h2>
        <div className="inicio-sinais">
          {SINAIS.map((s) => (
            <div className="inicio-sinal" key={s.valor}>
              <strong>{s.valor}</strong>
              <span>{s.texto}</span>
            </div>
          ))}
          <div className="inicio-sinal inicio-sinal-plataforma">
            <strong>{resumo ? resumo.total : "–"}</strong>
            <span>ocorrências registradas na plataforma</span>
          </div>
        </div>
        <p className="inicio-fonte">
          Fontes: Silva et al. (2025), com dados do INPE; MapBiomas Alerta (2024).
        </p>
      </section>

      <section className="inicio-secao inicio-secao-clara">
        <h2>Conscientização começa pela informação</h2>
        {erroConteudos && (
          <p className="inicio-aviso">
            Não foi possível carregar os conteúdos. Confira se a API está ligada.
          </p>
        )}
        <div className="inicio-cards">
          {destaques.map((c) => (
            <article className="inicio-card" key={c.id}>
              <span className="inicio-tag">{rotuloCategoria(c.categoria)}</span>
              <h3>{c.titulo}</h3>
              <p>{c.corpo.length > 140 ? c.corpo.slice(0, 140) + "…" : c.corpo}</p>
            </article>
          ))}
        </div>
        <Link to="/educacao" className="inicio-link">
          Ver todos os conteúdos →
        </Link>
      </section>

      <section className="inicio-final">
        <h2>Observar. Informar. Preservar.</h2>
        <p>Cada registro pode fazer a diferença na proteção do nosso bioma.</p>
        <Link to="/registrar" className="inicio-botao inicio-botao-destaque">
          Fazer uma denúncia
        </Link>
      </section>
    </div>
  );
}
