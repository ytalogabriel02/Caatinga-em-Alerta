import { useEffect, useState } from "react";
import { listarTiposOcorrencia } from "../../services/municipios";
import Icone from "../../components/common/Icone";

const APOIO = {
  queimada: "Fogo, fumaça ou área queimada",
  desmatamento: "Retirada ou corte de vegetação",
};

// Procura a dica pelo nome do tipo (ex.: "Queimada" -> "queimada")
function apoioDoTipo(nome) {
  const chave = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return APOIO[chave] ?? "";
}

export default function PassoOqueAconteceu({ dados, erros, alterar }) {
  const [tipos, setTipos] = useState([]);

  useEffect(() => {
    listarTiposOcorrencia().then(setTipos).catch(() => setTipos([]));
  }, []);

  return (
    <>
      <header className="reg-passo-topo">
        <span className="reg-numero">01</span>
        <div>
          <span className="reg-eyebrow">Identificação</span>
          <h2>O que aconteceu?</h2>
          <p>Selecione o tipo de ocorrência e conte o que você observou.</p>
        </div>
      </header>

      <div className="reg-campo">
        <label>Tipo de ocorrência <i>*</i></label>
        <div className="reg-tipos">
          {tipos.map((t) => {
            const queimada = t.nome.toLowerCase().includes("queim");
            const marcado = dados.tipo_id === t.id;
            return (
              <button
                type="button"
                key={t.id}
                className={`reg-tipo ${marcado ? "marcado" : ""} ${queimada ? "queimada" : "desmatamento"}`}
                onClick={() => alterar("tipo_id", t.id)}
                aria-pressed={marcado}
              >
                <span className="reg-tipo-icone">
                  <Icone nome={queimada ? "chama" : "folha"} tamanho={22} />
                </span>
                <span className="reg-tipo-texto">
                  <b>{t.nome}</b>
                  <small>{apoioDoTipo(t.nome)}</small>
                </span>
                <span className="reg-tipo-marca">{marcado && <Icone nome="check" tamanho={12} />}</span>
              </button>
            );
          })}
        </div>
        {erros.tipo_id && <span className="reg-erro">{erros.tipo_id}</span>}
      </div>

      <div className="reg-campo">
        <label htmlFor="titulo">Título da ocorrência <i>*</i></label>
        <input
          id="titulo"
          type="text"
          maxLength={120}
          placeholder="Ex.: Foco de queimada próximo à rodovia"
          value={dados.titulo}
          onChange={(e) => alterar("titulo", e.target.value)}
        />
        <small className="reg-dica">Use uma frase curta que resume o ocorrido.</small>
        {erros.titulo && <span className="reg-erro">{erros.titulo}</span>}
      </div>

      <div className="reg-campo">
        <label htmlFor="descricao">Descreva o que você observou <i>*</i></label>
        <div className="reg-textarea">
          <textarea
            id="descricao"
            rows={5}
            maxLength={800}
            placeholder="Conte o que aconteceu, o tamanho aproximado da área, se havia fumaça, pessoas ou animais próximos…"
            value={dados.descricao}
            onChange={(e) => alterar("descricao", e.target.value)}
          />
          <span className="reg-contador">{dados.descricao.length} / 800 caracteres</span>
        </div>
        {erros.descricao && <span className="reg-erro">{erros.descricao}</span>}
      </div>

      <div className="reg-campo">
        <label htmlFor="risco">Nível de risco percebido <i>*</i></label>
        <select id="risco" value={dados.nivel_risco} onChange={(e) => alterar("nivel_risco", e.target.value)}>
          <option value="">Selecione uma opção</option>
          <option value="baixo">Baixo</option>
          <option value="medio">Médio</option>
          <option value="alto">Alto</option>
        </select>
        {erros.nivel_risco && <span className="reg-erro">{erros.nivel_risco}</span>}
      </div>
    </>
  );
}