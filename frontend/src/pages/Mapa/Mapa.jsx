import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  WMSTileLayer,
  LayersControl,
  ZoomControl,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { listarOcorrencias } from "../../services/ocorrencias";
import { listarTiposOcorrencia, listarStatusOcorrencia } from "../../services/municipios";
import { formatarDataHora, lerData } from "../../utils/formatarData";
import Icone from "../../components/common/Icone";
import "./Mapa.css";

const INPE_QUEIMADAS = "https://terrabrasilis.dpi.inpe.br/queimadas/geoserver/wms";
const INPE_DESMATAMENTO = "https://terrabrasilis.dpi.inpe.br/geoserver/prodes-caatinga-nb/ows";

const BASES = {
  mapa: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  satelite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
};

const PERIODOS = [
  { valor: "todo", texto: "Todo o período" },
  { valor: "7", texto: "Últimos 7 dias" },
  { valor: "30", texto: "Últimos 30 dias" },
  { valor: "90", texto: "Últimos 90 dias" },
];

// ---------- marcadores redondos com ícone ----------
const CHAMA =
  "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z";
const FOLHA =
  "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10zM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12";

function criarIcone(cor, caminho) {
  return L.divIcon({
    className: "mapa-pino",
    html: `<span style="background:${cor}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${caminho}"/></svg></span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

const ICONE_QUEIMADA = criarIcone("#c1543a", CHAMA);
const ICONE_DESMATAMENTO = criarIcone("#d99a4e", FOLHA);

// ---------- funções de apoio ----------
const semAcento = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const ehQueimada = (o) => semAcento(o.tipo.nome).includes("queim");

function corDoStatus(nome) {
  const n = semAcento(nome);
  if (n.includes("valid")) return "#d99a4e";
  if (n.includes("confirm")) return "#2e6b4f";
  if (n.includes("encaminh")) return "#2b3a55";
  if (n.includes("conclu")) return "#2e6b4f";
  return "#8a8678";
}

// Diz se a ocorrência passa pelos filtros.
// "ignorar" deixa um filtro de fora (usado para contar os números do painel).
function passa(o, filtros, agora, ignorar) {
  if (ignorar !== "tipo" && filtros.tipoSel && o.tipo.id !== filtros.tipoSel) return false;
  if (ignorar !== "status" && filtros.statusOcultos.includes(o.status.id)) return false;
  if (filtros.busca.trim() && !semAcento(o.municipio.nome).includes(semAcento(filtros.busca.trim()))) return false;
  if (filtros.periodo !== "todo" && agora - lerData(o.data_registro).getTime() > Number(filtros.periodo) * 86400000) {
    return false;
  }
  return true;
}

// Move o mapa para mostrar os pontos que estão na tela depois dos filtros
function AjustarVista({ pontos }) {
  const mapa = useMap();
  useEffect(() => {
    if (pontos.length === 0) return;
    if (pontos.length === 1) {
      mapa.setView([pontos[0].latitude, pontos[0].longitude], 12);
      return;
    }
    mapa.fitBounds(
      pontos.map((o) => [o.latitude, o.longitude]),
      { padding: [60, 60], maxZoom: 13 },
    );
  }, [pontos, mapa]);
  return null;
}

export default function Mapa() {
  const [ocorrencias, setOcorrencias] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [statusLista, setStatusLista] = useState([]);
  const [erro, setErro] = useState("");

  const [tipoSel, setTipoSel] = useState(null); // null = todas
  const [statusOcultos, setStatusOcultos] = useState([]); // ids desmarcados
  const [busca, setBusca] = useState("");
  const [periodo, setPeriodo] = useState("todo");
  const [base, setBase] = useState("mapa");
  const [agora] = useState(() => Date.now());

  useEffect(() => {
    Promise.all([listarOcorrencias({ limite: 100 }), listarTiposOcorrencia(), listarStatusOcorrencia()])
      .then(([dados, listaTipos, listaStatus]) => {
        setOcorrencias(dados.itens);
        setTipos(listaTipos);
        setStatusLista(listaStatus);
      })
      .catch(() => setErro("Não foi possível carregar as ocorrências."));
  }, []);

  function alternarStatus(id) {
    setStatusOcultos((antigo) => (antigo.includes(id) ? antigo.filter((s) => s !== id) : [...antigo, id]));
  }

  function limparFiltros() {
    setTipoSel(null);
    setStatusOcultos([]);
    setBusca("");
    setPeriodo("todo");
  }

  // ---------- aplica os filtros ----------
  const filtros = { tipoSel, statusOcultos, busca, periodo };

  const visiveis = useMemo(
    () => ocorrencias.filter((o) => passa(o, { tipoSel, statusOcultos, busca, periodo }, agora)),
    [ocorrencias, tipoSel, statusOcultos, busca, periodo, agora],
  );

  // números do painel: respeitam a busca e o período
  const totalTipo = (id) =>
    ocorrencias.filter((o) => o.tipo.id === id && passa(o, filtros, agora, "tipo")).length;
  const totalStatus = (id) =>
    ocorrencias.filter((o) => o.status.id === id && passa(o, filtros, agora, "status")).length;
  const totalTodas = ocorrencias.filter((o) => passa(o, filtros, agora, "tipo")).length;

  return (
    <div className="mapa-pagina">
      {/* ---------- faixa do topo ---------- */}
      <section className="mapa-faixa">
        <div className="container mapa-faixa-conteudo">
          <div>
            <span className="mapa-eyebrow">Visão territorial</span>
            <h1>Mapa de ocorrências</h1>
            <p>Explore os registros ambientais do Alto Oeste Potiguar.</p>
          </div>
          <Link to="/registrar" className="botao botao-destaque mapa-registrar">
            <Icone nome="pino" tamanho={16} /> Registrar ocorrência
          </Link>
        </div>
      </section>

      {erro && <p className="container mapa-erro">{erro}</p>}

      <div className="container mapa-corpo">
        {/* ---------- painel de filtros ---------- */}
        <aside className="mapa-filtros">
          <label className="mapa-busca">
            <Icone nome="busca" tamanho={16} />
            <input
              type="text"
              placeholder="Buscar município..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>

          <p className="mapa-contagem">
            {visiveis.length} {visiveis.length === 1 ? "registro exibido" : "registros exibidos"} ·{" "}
            <button type="button" onClick={limparFiltros}>Limpar filtros</button>
          </p>

          <div className="mapa-grupo">
            <h2>Tipo de ocorrência</h2>
            <button
              type="button"
              className={tipoSel === null ? "mapa-opcao ativa" : "mapa-opcao"}
              onClick={() => setTipoSel(null)}
            >
              <i style={{ background: "#a8a597" }} /> Todas <span>{totalTodas}</span>
            </button>
            {tipos.map((t) => (
              <button
                type="button"
                key={t.id}
                className={tipoSel === t.id ? "mapa-opcao ativa" : "mapa-opcao"}
                onClick={() => setTipoSel(t.id)}
              >
                <i style={{ background: semAcento(t.nome).includes("queim") ? "#c1543a" : "#d99a4e" }} /> {t.nome}
                <span>{totalTipo(t.id)}</span>
              </button>
            ))}
          </div>

          <div className="mapa-grupo">
            <h2>Situação</h2>
            {statusLista.map((s) => (
              <label key={s.id} className="mapa-check">
                <input
                  type="checkbox"
                  checked={!statusOcultos.includes(s.id)}
                  onChange={() => alternarStatus(s.id)}
                />
                {s.nome}
                <span>{totalStatus(s.id)}</span>
              </label>
            ))}
          </div>

          <div className="mapa-grupo">
            <h2>Período</h2>
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
              {PERIODOS.map((p) => (
                <option key={p.valor} value={p.valor}>{p.texto}</option>
              ))}
            </select>
          </div>
        </aside>

        {/* ---------- mapa ---------- */}
        <div className="mapa-caixa">
          <MapContainer center={[-6.11, -38.2]} zoom={10} zoomControl={false} className="mapa-area">
            <TileLayer url={BASES[base]} attribution="&copy; OpenStreetMap | Esri" />
            <ZoomControl position="bottomright" />
            <AjustarVista pontos={visiveis} />

            <LayersControl position="topright">
              <LayersControl.Overlay checked name="Focos de queimada em 2026 (INPE)">
                <WMSTileLayer
                  url={INPE_QUEIMADAS}
                  params={{
                    layers: "bdqueimadas3:focos",
                    format: "image/png",
                    transparent: true,
                    CQL_FILTER: "data_hora_gmt >= '2026-01-01' AND eh_satelite_referencia = true",
                  }}
                  attribution="Queimadas: INPE"
                />
              </LayersControl.Overlay>

              <LayersControl.Overlay name="Desmatamento anual (INPE/PRODES)">
                <WMSTileLayer
                  url={INPE_DESMATAMENTO}
                  params={{
                    layers: "prodes-caatinga-nb:yearly_deforestation",
                    format: "image/png",
                    transparent: true,
                  }}
                  opacity={0.2}
                  attribution="Desmatamento: INPE/PRODES"
                />
              </LayersControl.Overlay>
            </LayersControl>

            {visiveis.map((o) => (
              <Marker
                key={o.id}
                position={[o.latitude, o.longitude]}
                icon={ehQueimada(o) ? ICONE_QUEIMADA : ICONE_DESMATAMENTO}
              >
                <Popup>
                  <div className="mapa-popup">
                    <span className={ehQueimada(o) ? "mapa-tag queimada" : "mapa-tag desmatamento"}>
                      {o.tipo.nome}
                    </span>
                    <small>{o.codigo} · {formatarDataHora(o.data_registro)}</small>
                    <strong>{o.titulo}</strong>
                    <p><Icone nome="pino" tamanho={12} /> {o.municipio.nome}</p>
                    <div className="mapa-popup-rodape">
                      <span>
                        <i style={{ background: corDoStatus(o.status.nome) }} /> {o.status.nome}
                      </span>
                      <Link to={`/ocorrencias/${o.id}`}>
                        Ver detalhes <Icone nome="seta-direita" tamanho={12} />
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* alternar mapa / satélite */}
          <div className="mapa-base">
            <button type="button" className={base === "mapa" ? "ativo" : ""} onClick={() => setBase("mapa")}>
              <Icone nome="mapa" tamanho={14} /> Mapa
            </button>
            <button type="button" className={base === "satelite" ? "ativo" : ""} onClick={() => setBase("satelite")}>
              Satélite
            </button>
          </div>

          {/* legenda */}
          <div className="mapa-legenda">
            <b>Legenda</b>
            <span><i style={{ background: "#c1543a" }} /> Queimada</span>
            <span><i style={{ background: "#d99a4e" }} /> Desmatamento</span>
          </div>
        </div>
      </div>
    </div>
  );
}