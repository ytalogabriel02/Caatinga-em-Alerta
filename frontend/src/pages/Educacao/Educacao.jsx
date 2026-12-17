import { useEffect, useState } from "react";
import {
  listarConteudosEducativos,
  listarTrilhasAprendizagem,
} from "../../services/conteudosEducativos";
import { rotuloCategoria } from "./categorias";
import "./Educacao.css";

export default function Educacao() {
  const [trilhas, setTrilhas] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [trilhaAtiva, setTrilhaAtiva] = useState(null); // null = mostra todas

  useEffect(() => {
    Promise.all([listarTrilhasAprendizagem(), listarConteudosEducativos()])
      .then(([listaTrilhas, listaConteudos]) => {
        // Mostra as trilhas na ordem definida por ordem_exibicao.
        setTrilhas([...listaTrilhas].sort((a, b) => a.ordem_exibicao - b.ordem_exibicao));
        setConteudos(listaConteudos);
      })
      .catch(() => setErro(true))
      .finally(() => setCarregando(false));
  }, []);

  const trilhasVisiveis = trilhas.filter((t) => trilhaAtiva === null || t.id === trilhaAtiva);

  return (
    <div className="educacao">
      <header className="educacao-topo">
        <h1>Aprenda sobre a Caatinga</h1>
        <p>
          Conteúdos para entender o bioma, os riscos do fogo e do desmatamento e o que cada pessoa
          pode fazer.
        </p>
      </header>

      {carregando && <p className="educacao-aviso">Carregando conteúdos…</p>}

      {erro && (
        <p className="educacao-aviso">
          Não foi possível carregar os conteúdos. Confira se a API está ligada e se o
          seed_educacao foi executado.
        </p>
      )}

      {!carregando && !erro && trilhas.length > 0 && (
        <nav className="educacao-filtro" aria-label="Filtrar por trilha">
          <button
            className={trilhaAtiva === null ? "ativo" : ""}
            onClick={() => setTrilhaAtiva(null)}
          >
            Todas
          </button>
          {trilhas.map((t) => (
            <button
              key={t.id}
              className={trilhaAtiva === t.id ? "ativo" : ""}
              onClick={() => setTrilhaAtiva(t.id)}
            >
              {t.titulo}
            </button>
          ))}
        </nav>
      )}

      {trilhasVisiveis.map((trilha) => {
        const itens = conteudos.filter((c) => c.trilha_id === trilha.id);
        return (
          <section className="educacao-trilha" key={trilha.id}>
            <h2>{trilha.titulo}</h2>
            {itens.length === 0 ? (
              <p className="educacao-vazio">Ainda não há conteúdos nesta trilha.</p>
            ) : (
              <div className="educacao-cards">
                {itens.map((c) => (
                  <article className="educacao-card" key={c.id}>
                    <span className="educacao-tag">{rotuloCategoria(c.categoria)}</span>
                    <h3>{c.titulo}</h3>
                    <p>{c.corpo}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
