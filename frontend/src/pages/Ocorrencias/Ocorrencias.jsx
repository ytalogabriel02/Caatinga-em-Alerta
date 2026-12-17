import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarOcorrencias, buscarResumoOcorrencias } from "../../services/ocorrencias";
import { listarTiposOcorrencia, listarStatusOcorrencia, listarMunicipios } from "../../services/municipios";
import ResumoCards from "../../components/ocorrencias/ResumoCards";
import FiltroOcorrencias from "../../components/ocorrencias/FiltroOcorrencias";
import OcorrenciaCard from "../../components/ocorrencias/OcorrenciaCard";
import Icone from "../../components/common/Icone";
import "./Ocorrencias.css";

const POR_PAGINA = 6;

// Ex.: [1, 2, 3, "...", 9]
function paginasVisiveis(atual, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const lista = [1];
  const inicio = Math.max(2, atual - 1);
  const fim = Math.min(total - 1, atual + 1);
  if (inicio > 2) lista.push("...");
  for (let p = inicio; p <= fim; p++) lista.push(p);
  if (fim < total - 1) lista.push("...");
  lista.push(total);
  return lista;
}

export default function Ocorrencias() {
  const [resumo, setResumo] = useState(null);
  const [tipos, setTipos] = useState([]);
  const [statusLista, setStatusLista] = useState([]);
  const [municipios, setMunicipios] = useState([]);

  const [filtros, setFiltros] = useState({ busca: "", tipo_id: "", status_id: "", municipio_id: "" });
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState({ itens: [], total: 0 });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  // Dados que só precisam ser buscados uma vez, quando a página abre
  useEffect(() => {
    buscarResumoOcorrencias().then(setResumo).catch(() => setResumo(null));
    listarTiposOcorrencia().then(setTipos).catch(() => setTipos([]));
    listarStatusOcorrencia().then(setStatusLista).catch(() => setStatusLista([]));
    listarMunicipios().then(setMunicipios).catch(() => setMunicipios([]));
  }, []);

  // A lista é buscada de novo sempre que o filtro ou a página mudam.
  // O atraso de 300 ms evita uma chamada a cada letra digitada na busca.
  useEffect(() => {
    let ativo = true;
    const espera = setTimeout(async () => {
      setCarregando(true);
      setErro(false);
      try {
        const resposta = await listarOcorrencias({
          busca: filtros.busca || undefined,
          tipo_id: filtros.tipo_id || undefined,
          status_id: filtros.status_id || undefined,
          municipio_id: filtros.municipio_id || undefined,
          pagina,
          limite: POR_PAGINA,
        });
        if (ativo) setDados(resposta);
      } catch {
        if (ativo) setErro(true);
      } finally {
        if (ativo) setCarregando(false);
      }
    }, 300);

    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [filtros, pagina]);

  function mudarFiltro(campo, valor) {
    setFiltros({ ...filtros, [campo]: valor });
    setPagina(1); // filtro novo, volta para a primeira página
  }

  const totalPaginas = Math.max(1, Math.ceil(dados.total / POR_PAGINA));

  return (
    <div className="ocorrencias">
      <header className="oc-topo">
        <div className="container oc-topo-conteudo">
          <div>
            <span className="oc-eyebrow">Observatório regional</span>
            <h1>Ocorrências ambientais</h1>
            <p>
              Acompanhe os registros de queimadas e desmatamento enviados pela comunidade do Alto
              Oeste Potiguar.
            </p>
          </div>
          <Link to="/registrar" className="botao botao-destaque oc-botao-registrar">
            <Icone nome="pino" tamanho={16} /> Registrar ocorrência
          </Link>
        </div>
      </header>

      <div className="container">
        <ResumoCards resumo={resumo} />

        <FiltroOcorrencias
          filtros={filtros}
          tipos={tipos}
          statusLista={statusLista}
          municipios={municipios}
          aoMudar={mudarFiltro}
        />

        <div className="oc-contagem">
          <span>
            <b>{dados.total}</b> {dados.total === 1 ? "ocorrência encontrada" : "ocorrências encontradas"}
          </span>
          <span>
            Ordenar por: <b>Mais recentes</b>
          </span>
        </div>

        {erro && (
          <p className="mensagem-erro" role="alert">
            Não foi possível carregar as ocorrências. Confira se a API está ligada.
          </p>
        )}

        {!erro && carregando && <p className="oc-aviso">Carregando...</p>}

        {!erro && !carregando && dados.itens.length === 0 && (
          <p className="oc-aviso">Nenhuma ocorrência encontrada com esses filtros.</p>
        )}

        <div className="oc-grade">
          {dados.itens.map((o) => (
            <OcorrenciaCard key={o.id} ocorrencia={o} />
          ))}
        </div>

        {totalPaginas > 1 && (
          <nav className="oc-paginacao" aria-label="Paginação">
            <button type="button" disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>
              Anterior
            </button>
            {paginasVisiveis(pagina, totalPaginas).map((p, i) =>
              p === "..." ? (
                <span key={`pontos-${i}`}>…</span>
              ) : (
                <button
                  type="button"
                  key={p}
                  className={p === pagina ? "ativo" : ""}
                  onClick={() => setPagina(p)}
                >
                  {p}
                </button>
              )
            )}
            <button type="button" disabled={pagina === totalPaginas} onClick={() => setPagina(pagina + 1)}>
              Próxima
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}