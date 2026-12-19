import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { buscarOcorrencia, listarFotos } from "../../services/ocorrencias";
import { formatarDataHora, lerData } from "../../utils/formatarData";
import Icone from "../../components/common/Icone";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./OcorrenciaDetalhe.css";

// Etapas na ordem em que acontecem (as mesmas 5 do banco)
const ETAPAS = [
  { nome: "Ocorrência recebida", apoio: "Registro enviado à plataforma" },
  { nome: "Em validação", apoio: "Análise de dados e imagens" },
  { nome: "Confirmada", apoio: "Registro verificado" },
  { nome: "Encaminhamento", apoio: "Enviada aos órgãos responsáveis" },
  { nome: "Conclusão", apoio: "Aguardando" },
];

const ORIGEM = {
  cidadao: "Registro da comunidade",
  monitor: "Colaborador verificado",
  sistema: "Sistema automático",
};

// Descobre em que etapa a ocorrência está (0 a 4) pelo nome do status
function etapaDoStatus(nome) {
  const n = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (n.includes("receb")) return 0;
  if (n.includes("valid")) return 1;
  if (n.includes("confirm")) return 2;
  if (n.includes("encaminh")) return 3;
  return 4; // concluída
}

// -6.109 vira 06°06'32.4"S
function graus(valor, positivo, negativo) {
  const letra = valor >= 0 ? positivo : negativo;
  const abs = Math.abs(valor);
  const g = Math.floor(abs);
  const minutos = (abs - g) * 60;
  const m = Math.floor(minutos);
  const s = ((minutos - m) * 60).toFixed(1);
  return `${String(g).padStart(2, "0")}°${String(m).padStart(2, "0")}'${s}"${letra}`;
}

export default function OcorrenciaDetalhe() {
  const { id } = useParams();

  const [ocorrencia, setOcorrencia] = useState(null);
  const [fotos, setFotos] = useState([]);
  const [fotoAtual, setFotoAtual] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let ativo = true;

    // A ocorrência e as fotos são buscadas ao mesmo tempo
    Promise.all([buscarOcorrencia(id), listarFotos(id).catch(() => [])])
      .then(([dados, listaFotos]) => {
        if (!ativo) return;
        setOcorrencia(dados);
        setFotos(listaFotos);
      })
      .catch((e) => {
        if (!ativo) return;
        setErro(e.response?.status === 404 ? "naoencontrada" : "falha");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [id]);

  async function compartilhar() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // se o navegador bloquear, não faz nada
    }
  }

  if (carregando) {
    return <p className="det-aviso container">Carregando...</p>;
  }

  if (erro) {
    return (
      <div className="det-aviso container">
        <p>
          {erro === "naoencontrada"
            ? "Ocorrência não encontrada."
            : "Não foi possível carregar a ocorrência. Confira se a API está ligada."}
        </p>
        <Link to="/ocorrencias" className="det-voltar">
          <Icone nome="seta-esquerda" tamanho={14} /> Todas as ocorrências
        </Link>
      </div>
    );
  }

  const o = ocorrencia;
  const queimada = o.tipo.nome.toLowerCase().includes("queim");
  const etapa = etapaDoStatus(o.status.nome);
  const local = [o.local_referencia, o.municipio.nome, "Rio Grande do Norte"].filter(Boolean).join(" · ");
  const extensao = o.extensao_estimada ? `${o.extensao_estimada} hectares` : "Não informada";
  const foto = fotos[fotoAtual];

  return (
    <div className="detalhe">
      <div className="container">
        {/* ---------- topo ---------- */}
        <nav className="det-trilha" aria-label="Você está em">
          <Link to="/ocorrencias">
            <Icone nome="seta-esquerda" tamanho={14} /> Todas as ocorrências
          </Link>
          <span>/</span>
          <span>{o.codigo}</span>
        </nav>

        <div className="det-tags">
          <span className={`det-tipo ${queimada ? "tipo-queimada" : "tipo-desmatamento"}`}>
            <Icone nome={queimada ? "chama" : "folha"} tamanho={12} /> {o.tipo.nome}
          </span>
          <span className="det-status">
            <i /> {o.status.nome}
          </span>
        </div>
        <p className="det-meta">
          {o.codigo} <i>•</i> Registrada {formatarDataHora(o.data_registro).toLowerCase()}
        </p>

        <div className="det-titulo-linha">
          <div>
            <h1>{o.titulo}</h1>
            <p className="det-local">
              <Icone nome="pino" tamanho={14} /> {local}
            </p>
          </div>
          <div className="det-acoes">
            <button type="button" className="det-botao-contorno" onClick={compartilhar}>
              <Icone nome="compartilhar" tamanho={14} /> {copiado ? "Link copiado!" : "Compartilhar"}
            </button>
            <Link to="/registrar" className="botao botao-destaque det-botao-nova">
              Nova ocorrência
            </Link>
          </div>
        </div>

        <div className="det-grade">
          {/* ---------- coluna principal ---------- */}
          <div className="det-principal">
            <figure className="det-foto">
              {foto ? (
                <img
                  src={foto.url_imagem}
                  alt={`Foto da ocorrência: ${o.titulo}`}
                  // link que não abre sai da galeria
                  onError={() => {
                    setFotos((lista) => lista.filter((f) => f.id !== foto.id));
                    setFotoAtual(0);
                  }}
                />
              ) : (
                <div className="det-sem-foto">Esta ocorrência ainda não tem fotos.</div>
              )}
              {fotos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="det-seta det-seta-esq"
                    onClick={() => setFotoAtual((fotoAtual - 1 + fotos.length) % fotos.length)}
                    aria-label="Foto anterior"
                  >
                    <Icone nome="seta-esquerda" tamanho={16} />
                  </button>
                  <button
                    type="button"
                    className="det-seta det-seta-dir"
                    onClick={() => setFotoAtual((fotoAtual + 1) % fotos.length)}
                    aria-label="Próxima foto"
                  >
                    <Icone nome="seta-direita" tamanho={16} />
                  </button>
                </>
              )}
              <figcaption>
                <span>Imagem enviada pelo colaborador no momento do registro</span>
                {fotos.length > 0 && (
                  <span>
                    {fotoAtual + 1} de {fotos.length}
                  </span>
                )}
              </figcaption>
            </figure>

            <section className="det-cartao">
              <span className="det-eyebrow">Relato da ocorrência</span>
              <h2>O que foi observado</h2>
              <p className="det-relato">{o.descricao}</p>

              <ul className="det-dados">
                <li>
                  <Icone nome="calendario" tamanho={18} />
                  <div>
                    <b>Data e hora</b>
                    <span>{lerData(o.data_registro).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" })}</span>
                  </div>
                </li>
                <li>
                  <Icone nome="chama" tamanho={18} />
                  <div>
                    <b>Extensão estimada</b>
                    <span>{extensao}</span>
                  </div>
                </li>
                <li>
                  <Icone nome="usuario" tamanho={18} />
                  <div>
                    <b>Origem do registro</b>
                    <span>{ORIGEM[o.origem_registro] ?? o.origem_registro}</span>
                  </div>
                </li>
              </ul>
            </section>

            <section className="det-cartao det-cartao-mapa">
              <div className="det-cartao-topo">
                <span className="det-eyebrow">Localização</span>
                <h2>Onde aconteceu</h2>
              </div>

              {/* Ilustração do protótipo. O mapa interativo de verdade fica na página Mapa. */}
                            <div className="det-mapa">
                <MapContainer
                  center={[o.latitude, o.longitude]}
                  zoom={13}
                  scrollWheelZoom={false}
                  className="det-mapa-leaflet"
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap"
                  />
                  <CircleMarker
                    center={[o.latitude, o.longitude]}
                    radius={14}
                    pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#c1543a", fillOpacity: 1 }}
                  >
                    <Tooltip permanent direction="top" offset={[0, -12]}>
                      {o.municipio.nome}
                    </Tooltip>
                  </CircleMarker>
                </MapContainer>
                <span className="det-coordenadas">
                  {graus(o.latitude, "N", "S")} · {graus(o.longitude, "E", "W")}
                </span>
              </div>
            </section>
          </div>

          {/* ---------- coluna lateral ---------- */}
          <aside className="det-lateral">
            <section className="det-cartao">
              <span className="det-eyebrow">Acompanhamento</span>
              <h2>Status do registro</h2>

              <ol className="det-linha">
                {ETAPAS.map((e, i) => (
                  <li key={e.nome} className={i < etapa ? "feita" : i === etapa ? "atual" : "pendente"}>
                    <span className="det-ponto">{i < etapa && <Icone nome="check" tamanho={11} />}</span>
                    <div>
                      <b>{e.nome}</b>
                      <small>{i === 0 ? formatarDataHora(o.data_registro) : e.apoio}</small>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="det-validamos">
                <Icone nome="escudo" tamanho={16} />
                <div>
                  <b>Por que validamos?</b>
                  <p>Conferimos registros para evitar informações incorretas e manter o mapa confiável.</p>
                </div>
              </div>
            </section>

            <section className="det-risco">
              <Icone nome="chama" tamanho={20} />
              <div>
                <b>Há risco imediato?</b>
                <p>Em caso de incêndio ativo, ligue para o Corpo de Bombeiros.</p>
                <strong>193</strong>
              </div>
            </section>

            <section className="det-cartao">
              <span className="det-eyebrow">Transparência</span>
              <h2>Sobre os dados</h2>
              <p className="det-sobre">
                {etapa <= 1
                  ? "Este registro foi enviado por um usuário da plataforma e ainda está em processo de validação."
                  : "Este registro foi enviado por um usuário da plataforma e já passou pela validação da equipe."}
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}