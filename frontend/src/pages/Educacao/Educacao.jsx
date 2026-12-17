import { useEffect, useState } from "react";
import {
  listarConteudosEducativos,
  listarTrilhasAprendizagem,
} from "../../services/conteudosEducativos";
import Icone from "../../components/common/Icone";
import { rotuloCategoria } from "./categorias";
import biomaImg from "../../assets/imagens/bioma-pedras.jpg";
import cercaImg from "../../assets/imagens/cacto-cerca.jpg";
import verdeImg from "../../assets/imagens/cacto-verde.jpg";
import "./Educacao.css";

// Fotos do projeto (src/assets/imagens). Os cartões usam as fotos em rodízio.
const FOTOS = [
  { src: cercaImg, alt: "Cacto em área de Caatinga seca, com vegetação rala ao fundo" },
  { src: biomaImg, alt: "Cactos e vegetação da Caatinga ao entardecer, sobre rocha" },
  { src: verdeImg, alt: "Cacto verde em meio à vegetação da Caatinga" },
];

// Tempo de leitura estimado: cerca de 200 palavras por minuto, no mínimo 1 minuto.
function minutosDeLeitura(texto) {
  const palavras = texto.trim().split(/\s+/).length;
  return Math.max(1, Math.round(palavras / 200));
}

export default function Educacao() {
  const [trilhas, setTrilhas] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [categoriaAtiva, setCategoriaAtiva] = useState(null); // null = todas
  const [abertoId, setAbertoId] = useState(null); // cartão com o texto completo

  useEffect(() => {
    Promise.all([listarTrilhasAprendizagem(), listarConteudosEducativos()])
      .then(([listaTrilhas, listaConteudos]) => {
        setTrilhas(listaTrilhas);
        setConteudos(listaConteudos);
      })
      .catch(() => setErro(true))
      .finally(() => setCarregando(false));
  }, []);

  // Ordem: primeiro pela ordem da trilha, depois pelo id do conteúdo.
  const ordemTrilha = Object.fromEntries(trilhas.map((t) => [t.id, t.ordem_exibicao]));
  const ordenados = [...conteudos].sort(
    (a, b) => (ordemTrilha[a.trilha_id] ?? 0) - (ordemTrilha[b.trilha_id] ?? 0) || a.id - b.id,
  );
  const categorias = [...new Set(ordenados.map((c) => c.categoria))];
  const visiveis = ordenados.filter((c) => categoriaAtiva === null || c.categoria === categoriaAtiva);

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

      {!carregando && !erro && (
        <>
          <div className="educacao-barra">
            <h2>Conteúdos em destaque</h2>
            <nav className="educacao-filtro" aria-label="Filtrar por categoria">
              <button
                className={categoriaAtiva === null ? "ativo" : ""}
                onClick={() => setCategoriaAtiva(null)}
              >
                Todos
              </button>
              {categorias.map((cat) => (
                <button
                  key={cat}
                  className={categoriaAtiva === cat ? "ativo" : ""}
                  onClick={() => setCategoriaAtiva(cat)}
                >
                  {rotuloCategoria(cat)}
                </button>
              ))}
            </nav>
          </div>

          {visiveis.length === 0 ? (
            <p className="educacao-vazio">Ainda não há conteúdos nesta categoria.</p>
          ) : (
            <div className="educacao-cards">
              {visiveis.map((c, i) => {
                const foto = FOTOS[i % FOTOS.length];
                const aberto = abertoId === c.id;
                return (
                  <article className="educacao-card" key={c.id}>
                    <div className="educacao-card-foto">
                      <img src={foto.src} alt={foto.alt} loading="lazy" />
                      <span className="educacao-tag">{rotuloCategoria(c.categoria)}</span>
                    </div>
                    <div className="educacao-card-corpo">
                      <span className="educacao-meta">Leitura · {minutosDeLeitura(c.corpo)} min</span>
                      <h3>{c.titulo}</h3>
                      <p className={aberto ? "" : "educacao-resumo"}>{c.corpo}</p>
                      <button
                        className="educacao-ler"
                        onClick={() => setAbertoId(aberto ? null : c.id)}
                        aria-expanded={aberto}
                      >
                        {aberto ? "Mostrar menos" : "Ler conteúdo"}
                        <Icone nome="seta-direita" tamanho={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
