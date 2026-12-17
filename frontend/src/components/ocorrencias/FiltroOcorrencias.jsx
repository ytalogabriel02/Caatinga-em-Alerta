import { useState } from "react";
import Icone from "../common/Icone";

export default function FiltroOcorrencias({ filtros, tipos, statusLista, municipios, aoMudar }) {
  const [abertos, setAbertos] = useState(false);

  return (
    <div className="oc-filtros">
      <div className="oc-filtros-linha">
        <label className="oc-busca">
          <Icone nome="busca" tamanho={16} />
          <input
            type="search"
            placeholder="Buscar por local, código ou descrição..."
            value={filtros.busca}
            onChange={(e) => aoMudar("busca", e.target.value)}
          />
        </label>

        <div className="oc-segmentos" role="group" aria-label="Tipo de ocorrência">
          <button
            type="button"
            className={filtros.tipo_id === "" ? "ativo" : ""}
            onClick={() => aoMudar("tipo_id", "")}
          >
            Todas
          </button>
          {tipos.map((t) => (
            <button
              type="button"
              key={t.id}
              className={filtros.tipo_id === String(t.id) ? "ativo" : ""}
              onClick={() => aoMudar("tipo_id", String(t.id))}
            >
              {t.nome}
            </button>
          ))}
        </div>

        <button type="button" className="oc-mais-filtros" onClick={() => setAbertos(!abertos)}>
          <Icone nome="filtro" tamanho={16} /> Mais filtros
        </button>
      </div>

      {abertos && (
        <div className="oc-filtros-extra">
          <label>
            Status
            <select value={filtros.status_id} onChange={(e) => aoMudar("status_id", e.target.value)}>
              <option value="">Todos</option>
              {statusLista.map((s) => (
                <option key={s.id} value={s.id}>{s.nome}</option>
              ))}
            </select>
          </label>
          <label>
            Município
            <select value={filtros.municipio_id} onChange={(e) => aoMudar("municipio_id", e.target.value)}>
              <option value="">Todos</option>
              {municipios.map((m) => (
                <option key={m.id} value={m.id}>{m.nome}</option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}