import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarConteudosEducativos } from "../../services/conteudosEducativos";
import { buscarResumoOcorrencias, listarOcorrencias } from "../../services/ocorrencias";
import { listarTiposOcorrencia } from "../../services/municipios";
import { formatarDataHora } from "../../utils/formatarData";
import { rotuloCategoria } from "../Educacao/categorias";
import Icone from "../../components/common/Icone";
import biomaImg from "../../assets/imagens/bioma-pedras.jpg";
import cercaImg from "../../assets/imagens/cacto-cerca.jpg";
import "./Inicio.css";

const SINAIS = [
  { valor: "9.135", texto: "hectares de vegetação nativa desmatados no RN em 2023" },
  { valor: "+161%", texto: "aumento do desmatamento em relação ao ano anterior" },
  { valor: "≈90%", texto: "das queimadas na região têm origem em ações humanas" },
];

const ODS = [
  { numero: "03", texto: "Saúde e bem-estar" },
  { numero: "13", texto: "Ação contra a mudança do clima" },
  { numero: "15", texto: "Vida terrestre" },
];

// Se a API não devolver conteúdos, a tela mostra estes textos do protótipo.
const PADRAO = [
  { id: "p1", categoria: "prevencao", titulo: "O fogo não é a única saída.", corpo: "Conheça práticas de manejo sustentável que protegem o solo e a produção sem colocar a Caatinga em risco." },
  { id: "p2", categoria: "impactos", titulo: "Queimadas: causas e consequências", corpo: "Como o fogo afeta a biodiversidade, o solo e a nossa saúde." },
  { id: "p3", categoria: "bioma", titulo: "Como reconhecer e denunciar", corpo: "Um guia simples para registrar uma ocorrência com segurança." },
];

function resumir(texto, limite) {
  return texto.length > limite ? texto.slice(0, limite) + "…" : texto;
}

export default function Inicio() {
  const [conteudos, setConteudos] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [tipos, setTipos] = useState([]); // [{ id, nome, total }]
  const [recente, setRecente] = useState(null); // última ocorrência registrada

  useEffect(() => {
    // Cada busca é independente: se uma falhar, a outra continua funcionando.
    listarConteudosEducativos()
      .then((lista) => setConteudos(lista.slice(0, 3)))
      .catch(() => setConteudos([]));

    buscarResumoOcorrencias()
      .then(setResumo)
      .catch(() => setResumo(null));
      
    listarOcorrencias({ limite: 1 })
      .then((dados) => setRecente(dados.itens[0] ?? null))
      .catch(() => setRecente(null));

    // quantas ocorrências existem de cada tipo
    listarTiposOcorrencia()
      .then((lista) =>
        Promise.all(
          lista.map(async (t) => {
            const { total } = await listarOcorrencias({ tipo_id: t.id, limite: 1 });
            return { id: t.id, nome: t.nome, total };
          }),
        ),
      )
      .then(setTipos)
      .catch(() => setTipos([]));
  }, []);

  const cards = conteudos.length === 3 ? conteudos : PADRAO;
  const [destaque, cardA, cardB] = cards;

  return (
    <div className="inicio">
      {/* ---------- HERO ---------- */}
      <section className="inicio-hero">
        <div className="container inicio-hero-conteudo">
          <span className="inicio-selo">
            <i className="inicio-selo-ponto" /> Monitoramento colaborativo
          </span>
          <h1>
            A Caatinga pede <em>atenção.</em>
          </h1>
          <p>
            Informação, tecnologia e participação comunitária para proteger o único bioma
            exclusivamente brasileiro.
          </p>
          <div className="inicio-botoes">
            <Link to="/registrar" className="inicio-botao-claro">
              Registrar ocorrência <Icone nome="seta-direita" />
            </Link>
            <Link to="/mapa" className="inicio-botao-texto">
              Explorar o mapa <Icone nome="mapa" />
            </Link>
          </div>

          <aside className="inicio-hero-cartao">
            <span className="inicio-eyebrow-claro">Alto Oeste Potiguar</span>
            <strong>Um território vivo, monitorado por quem faz parte dele.</strong>
            <a href="#sobre">
              Conheça a iniciativa <Icone nome="seta-direita" tamanho={14} />
            </a>
          </aside>
        </div>
        <span className="inicio-descubra">Descubra</span>
      </section>

      {/* ---------- SINAIS ---------- */}
      <section className="inicio-sinais">
        <div className="container inicio-sinais-grade">
          <div className="inicio-sinais-titulo">
            <span className="inicio-eyebrow">Por que isso importa</span>
            <h2>Os sinais já estão diante de nós.</h2>
          </div>
          {SINAIS.map((s) => (
            <div className="inicio-sinal" key={s.valor}>
              <strong>{s.valor}</strong>
              <span>{s.texto}</span>
            </div>
          ))}
        </div>
        <p className="container inicio-fontes">Fontes: MapBiomas (2024) e Silva et al. (2025)</p>
      </section>

      {/* ---------- OBSERVATÓRIO / MAPA ---------- */}
      <section className="inicio-secao">
        <div className="container">
          <div className="inicio-cabeca">
            <div>
              <span className="inicio-eyebrow">Observatório regional</span>
              <h2>O território, em tempo real.</h2>
            </div>
            <p>
              Visualize ocorrências registradas pela comunidade e dados de fontes oficiais em um
              só lugar.
            </p>
          </div>

          {/* Ilustração do protótipo. O mapa de verdade (Leaflet) fica na página Mapa. */}
          <div className="inicio-observatorio">
            <div className="inicio-filtros">
              <span className="inicio-eyebrow-claro">Ocorrências por tipo</span>
              <ul>
                <li><span><i className="ponto ponto-todos" />Todos</span><b>{resumo?.total ?? "–"}</b></li>
                {tipos.map((t) => (
                  <li key={t.id}>
                    <span>
                      <i className={`ponto ${t.nome.toLowerCase().includes("queim") ? "ponto-queimada" : "ponto-desmat"}`} />
                      {t.nome}
                    </span>
                    <b>{t.total}</b>
                  </li>
                ))}
              </ul>
              <div className="inicio-validacao">
                <Icone nome="escudo" tamanho={18} />
                <div>
                  <strong>Dados em validação</strong>
                  <p>Registros da comunidade passam por verificação.</p>
                </div>
              </div>
            </div>


            <div className="inicio-mapa">
              <svg viewBox="0 0 710 387" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                  <pattern id="grade" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M40 0H0V40" fill="none" stroke="#d6cfba" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="710" height="387" fill="#e7e1d1" />
                <rect width="710" height="387" fill="url(#grade)" opacity="0.6" />
                <path d="M90 0C120 60 170 100 200 170S270 300 310 387" stroke="#f5f0e4" strokeWidth="9" fill="none" />
                <path d="M340 0C420 80 470 180 560 250S650 330 710 345" stroke="#f5f0e4" strokeWidth="9" fill="none" />
                <path d="M0 295C100 290 160 245 240 238S400 180 560 130S680 80 710 70" stroke="#c9bf9f" strokeWidth="5" fill="none" />
                <path d="M170 135C260 85 380 95 520 110S640 90 700 70" stroke="#c9bf9f" strokeWidth="1.5" strokeDasharray="4 5" fill="none" />
                <g fill="#8a826c" fontSize="11" letterSpacing="1.2">
                  <text x="57" y="81">SÃO MIGUEL</text>
                  <text x="419" y="76">PORTALEGRE</text>
                  <text x="212" y="176">PAU DOS FERROS</text>
                  <text x="576" y="162">MARTINS</text>
                  <text x="488" y="267">ALEXANDRIA</text>
                  <text x="89" y="323">LUÍS GOMES</text>
                </g>
               
              </svg>

                            {recente && (
                <div className="inicio-popup">
                  <span className="inicio-popup-tipo">Último registro · {recente.tipo.nome}</span>
                  <strong>{resumir(recente.titulo, 45)}</strong>
                  <small>
                    {recente.municipio.nome} · {formatarDataHora(recente.data_registro)} · {recente.status.nome}
                  </small>
                  <Link to={`/ocorrencias/${recente.id}`}>Ver detalhes <Icone nome="chevron" tamanho={12} /></Link>
                </div>
              )}

              <div className="inicio-zoom">
                <span><Icone nome="mais" tamanho={14} /></span>
                <span><Icone nome="menos" tamanho={14} /></span>
              </div>
            </div>
          </div>

          <div className="inicio-observatorio-rodape">
            <span className="inicio-atualizacao">
              <i className="ponto ponto-ok" />
              {resumo ? `${resumo.total} ocorrências registradas na plataforma` : "Registros enviados pela comunidade"}
            </span>
            <Link to="/registrar" className="inicio-botao-contorno">
              <Icone nome="pino" tamanho={16} /> Registrar uma ocorrência
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- BIOMA ---------- */}
      <section className="inicio-bioma">
        <div className="container inicio-bioma-grade">
          <div className="inicio-bioma-foto">
            <img src={biomaImg} alt="Cactos entre rochas da Caatinga ao pôr do sol" />
            <div className="inicio-bioma-selo">
              <b>01</b>
              <div>
                <strong>Bioma exclusivo</strong>
                <span>Patrimônio natural que só existe no Brasil.</span>
              </div>
            </div>
          </div>

          <div className="inicio-bioma-texto">
            <span className="inicio-eyebrow">Nosso patrimônio</span>
            <h2>
              Resistente por natureza. <em>Vulnerável por ação.</em>
            </h2>
            <p className="inicio-lead">
              A Caatinga é muito mais do que uma paisagem seca. É um ecossistema único, rico em
              biodiversidade e essencial para milhões de pessoas.
            </p>
            <p>
              No Alto Oeste Potiguar, o fogo e o desmatamento ameaçam a vegetação nativa,
              empobrecem o solo e afetam diretamente a saúde e a produção de comunidades rurais.
              Conhecer é o primeiro passo para preservar.
            </p>
            <Link to="/educacao" className="inicio-link-sublinhado">
              Entenda o bioma <Icone nome="seta-direita" tamanho={16} />
            </Link>

            <ul className="inicio-bioma-temas">
              <li><Icone nome="arvore" tamanho={18} /> Biodiversidade</li>
              <li><Icone nome="coracao" tamanho={18} /> Saúde e bem-estar</li>
              <li><Icone nome="folha" tamanho={18} /> Clima</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- INFORMAÇÃO ---------- */}
      <section className="inicio-secao">
        <div className="container">
          <div className="inicio-centro">
            <span className="inicio-eyebrow">Conhecimento que protege</span>
            <h2>Informação para transformar.</h2>
            <p>
              Conteúdos claros e confiáveis para entender os riscos, prevenir danos e cultivar
              alternativas sustentáveis.
            </p>
          </div>

          <div className="inicio-conteudos">
            <article className="inicio-conteudo-grande">
              <img src={cercaImg} alt="Cacto ao lado de uma cerca no sertão" />
              <div>
                <span className="inicio-eyebrow-dourado">{rotuloCategoria(destaque.categoria)}</span>
                <h3>{destaque.titulo}</h3>
                <p>{resumir(destaque.corpo, 120)}</p>
                <Link to="/educacao">
                  Ler conteúdo <Icone nome="seta-direita" tamanho={16} />
                </Link>
              </div>
            </article>

            <div className="inicio-conteudos-lado">
              {[
                { c: cardA, icone: "chama", classe: "icone-chama", link: "Saiba mais" },
                { c: cardB, icone: "folha", classe: "icone-folha", link: "Ver o guia" },
              ].map(({ c, icone, classe, link }) => (
                <article className="inicio-conteudo-pequeno" key={c.id}>
                  <span className={`inicio-conteudo-icone ${classe}`}>
                    <Icone nome={icone} tamanho={28} />
                  </span>
                  <div>
                    <span className="inicio-eyebrow">{rotuloCategoria(c.categoria)}</span>
                    <h3>{c.titulo}</h3>
                    <p>{resumir(c.corpo, 90)}</p>
                    <Link to="/educacao">
                      {link} <Icone nome="chevron" tamanho={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="inicio-centro">
            <Link to="/educacao" className="inicio-botao-contorno">
              Ver todos os conteúdos <Icone nome="livro" tamanho={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- SOBRE ---------- */}
      <section className="inicio-sobre" id="sobre">
        <div className="container inicio-sobre-grade">
          <div>
            <span className="inicio-eyebrow-dourado">Sobre o projeto</span>
            <h2>Tecnologia a serviço do território.</h2>
          </div>
          <div className="inicio-sobre-texto">
            <p>
              O <strong>Caatinga em Alerta</strong> nasce no IFRN Campus Pau dos Ferros para
              aproximar dados ambientais da realidade de quem vive no Alto Oeste Potiguar.
            </p>
            <p>
              Uma iniciativa que une Informática, Biologia e participação comunitária em favor dos
              Objetivos de Desenvolvimento Sustentável.
            </p>
            <Link to="/educacao" className="inicio-eyebrow-dourado-link">
              Conheça nossa história <Icone nome="seta-direita" tamanho={16} />
            </Link>
          </div>
          <ul className="inicio-ods">
            {ODS.map((o) => (
              <li key={o.numero}>
                <b>{o.numero}</b>
                <span>{o.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- CHAMADA FINAL ---------- */}
      <section className="inicio-final">
        <div className="container">
          <span className="inicio-eyebrow-dourado">A Caatinga também é sua</span>
          <h2>Observar. Informar. Preservar.</h2>
          <p>Cada registro pode fazer a diferença na proteção do nosso bioma.</p>
          <Link to="/registrar" className="botao botao-destaque inicio-botao-final">
            Fazer uma denúncia <Icone nome="seta-direita" tamanho={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}