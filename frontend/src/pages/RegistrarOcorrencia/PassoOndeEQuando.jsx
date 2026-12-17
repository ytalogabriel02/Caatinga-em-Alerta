import { useEffect, useState } from "react";
import { listarMunicipios } from "../../services/municipios";
import SeletorLocal from "../../components/ocorrencias/SeletorLocal";
import Icone from "../../components/common/Icone";

export default function PassoOndeEQuando({ dados, erros, alterar }) {
  const [municipios, setMunicipios] = useState([]);
  const [foco, setFoco] = useState(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    listarMunicipios().then(setMunicipios).catch(() => setMunicipios([]));
  }, []);

  function escolherPonto(lat, lon) {
    alterar("latitude", lat);
    alterar("longitude", lon);
    setAviso("");
  }

  function usarMinhaLocalizacao() {
    if (!navigator.geolocation) {
      setAviso("Seu navegador não permite obter a localização.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        escolherPonto(pos.coords.latitude, pos.coords.longitude);
        setFoco([pos.coords.latitude, pos.coords.longitude]);
      },
      () => setAviso("Não foi possível obter sua localização. Marque o ponto no mapa."),
    );
  }

  const marcado = dados.latitude !== null && dados.longitude !== null;

  return (
    <>
      <header className="reg-passo-topo">
        <span className="reg-numero">02</span>
        <div>
          <span className="reg-eyebrow">Localização</span>
          <h2>Onde aconteceu?</h2>
          <p>Indique o município e marque o local no mapa.</p>
        </div>
      </header>

      <div className="reg-campo">
        <label htmlFor="municipio">Município <i>*</i></label>
        <select id="municipio" value={dados.municipio_id} onChange={(e) => alterar("municipio_id", e.target.value)}>
          <option value="">Selecione</option>
          {municipios.map((m) => (
            <option key={m.id} value={m.id}>{m.nome}</option>
          ))}
        </select>
        {erros.municipio_id && <span className="reg-erro">{erros.municipio_id}</span>}
      </div>

      <div className="reg-campo">
        <label>Local no mapa <i>*</i></label>
        <div className="reg-mapa-caixa">
          <SeletorLocal latitude={dados.latitude} longitude={dados.longitude} foco={foco} aoEscolher={escolherPonto} />
          <div className="reg-mapa-rodape">
            <Icone nome="mapa" tamanho={16} />
            <div>
              <b>{marcado ? "Local marcado" : "Nenhum ponto marcado"}</b>
              <small>
                {marcado
                  ? `${dados.latitude.toFixed(5)}, ${dados.longitude.toFixed(5)}`
                  : "O ponto ajuda a equipe a chegar ao local."}
              </small>
            </div>
            <button type="button" className="reg-link" onClick={usarMinhaLocalizacao}>
              <Icone nome="alvo" tamanho={14} /> Usar minha localização
            </button>
          </div>
        </div>
        {aviso && <span className="reg-erro">{aviso}</span>}
        {erros.latitude && <span className="reg-erro">{erros.latitude}</span>}
      </div>
    </>
  );
}