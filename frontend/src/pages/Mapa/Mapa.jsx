import { MapContainer, TileLayer, WMSTileLayer, LayersControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Mapa.css";

// servidores do INPE (TerraBrasilis)
const INPE_QUEIMADAS = "https://terrabrasilis.dpi.inpe.br/queimadas/geoserver/wms";
const INPE_DESMATAMENTO = "https://terrabrasilis.dpi.inpe.br/geoserver/prodes-caatinga-nb/ows";

export default function Mapa() {
  return (
    <div>
      <h1>Mapa de ocorrências</h1>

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
        </LayersControl>
      </MapContainer>
    </div>
  );
}