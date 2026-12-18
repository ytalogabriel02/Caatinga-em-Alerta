import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarFotos } from "../../services/ocorrencias";
import { formatarDataHora } from "../../utils/formatarData";
import Icone from "../common/Icone";

const PRIORIDADE = { alto: "Prioridade alta", medio: "Prioridade média", baixo: "Prioridade baixa" };

// Deixa o nome do status sem acento e minúsculo, para escolher a cor
// Deixa o nome do status sem acento e minúsculo, para escolher a cor
function tipoDoStatus(nome) {
  const n = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (n.includes("receb")) return "recebida";
  if (n.includes("valid")) return "validacao";
  if (n.includes("encaminh")) return "encaminhada";
  return "confirmada"; // confirmada, concluída...
}

export default function OcorrenciaCard({ ocorrencia: o }) {
  const [fotoBuscada, setFotoBuscada] = useState(null);
  const [fotoFalhou, setFotoFalhou] = useState(false);

  // Se a lista não trouxer a foto de capa, busca a primeira foto da ocorrência
  useEffect(() => {
    if (o.foto_capa) return;
    let ativo = true;
    listarFotos(o.id)
      .then((fotos) => {
        if (ativo && fotos.length > 0) setFotoBuscada(fotos[0].url_imagem);
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [o.id, o.foto_capa]);

  const imagem = o.foto_capa || fotoBuscada;
  const queimada = o.tipo.nome.toLowerCase().includes("queim");
  const local = o.local_referencia ? `${o.local_referencia} · ${o.municipio.nome}` : o.municipio.nome;

  return (
    <article className="oc-card">
      <div className="oc-card-imagem">
        {imagem && !fotoFalhou ? (
          <img
            src={imagem}
            alt={`Foto da ocorrência: ${o.titulo}`}
            loading="lazy"
            onError={() => setFotoFalhou(true)}
          />
        ) : (
          <div className="oc-card-sem-foto" />
        )}
        <span className={`oc-card-tipo ${queimada ? "tipo-queimada" : "tipo-desmatamento"}`}>
          <Icone nome={queimada ? "chama" : "folha"} tamanho={12} />
          {o.tipo.nome}
        </span>
        <span className="oc-card-prioridade">{PRIORIDADE[o.nivel_risco]}</span>
      </div>

      <div className="oc-card-corpo">
        <p className="oc-card-meta">
          {o.codigo} <i>•</i> {formatarDataHora(o.data_registro)}
        </p>
        <h3>{o.titulo}</h3>
        <p className="oc-card-local">
          <Icone nome="pino" tamanho={14} /> {local}
        </p>

        <div className="oc-card-rodape">
          <span className={`oc-status status-${tipoDoStatus(o.status.nome)}`}>
            <i /> {o.status.nome}
          </span>
          <Link to={`/ocorrencias/${o.id}`} className="oc-card-link">
            Ver detalhes <Icone nome="seta-direita" tamanho={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}