import { MapContainer, TileLayer, WMSTileLayer, LayersControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Mapa.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Marker, Popup, LayerGroup } from "react-leaflet";  
import L from "leaflet";
import iconeMarcador from "leaflet/dist/images/marker-icon.png";
import iconeMarcador2x from "leaflet/dist/images/marker-icon-2x.png";
import sombraMarcador from "leaflet/dist/images/marker-shadow.png";
import { listarOcorrencias } from "../../services/ocorrencias";


const INPE_QUEIMADAS = "https://terrabrasilis.dpi.inpe.br/queimadas/geoserver/wms";
const INPE_DESMATAMENTO = "https://terrabrasilis.dpi.inpe.br/geoserver/prodes-caatinga-nb/ows";

const icone = L.icon({
  iconUrl: iconeMarcador,
  iconRetinaUrl: iconeMarcador2x,
  shadowUrl: sombraMarcador,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function Mapa() {
  const [ocorrencias, setOcorrencias] = useState([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarOcorrencias({ limite: 100 })
      .then((dados) => setOcorrencias(dados.itens))
      .catch(() => setErro("Não foi possível carregar as ocorrências."));
  }, []);

  return (
    <div>
      <h1>Mapa de ocorrências</h1>
      {erro && <p>{erro}</p>}

      <MapContainer center={[-6.11, -38.20]} zoom={9} className="mapa-area">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />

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

          <LayersControl.Overlay checked name="Ocorrências registradas">
            <LayerGroup>
              {ocorrencias.map((oc) => (
                <Marker key={oc.id} position={[oc.latitude, oc.longitude]} icon={icone}>
                  <Popup>
                    <strong>{oc.titulo}</strong>
                    <br />
                    {oc.tipo.nome} · {oc.municipio.nome}
                    <br />
                    Status: {oc.status.nome}
                    <br />
                    <Link to={`/ocorrencias/${oc.id}`}>Ver detalhes</Link>
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>
        </LayersControl>
      </MapContainer>
    </div>
  );
}