import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Avisa a página quando a pessoa clica no mapa
function Cliques({ aoEscolher }) {
  useMapEvents({
    click: (e) => aoEscolher(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

// Move o mapa até o ponto (usado pelo botão "Usar minha localização")
function Foco({ foco }) {
  const mapa = useMap();
  useEffect(() => {
    if (foco) mapa.setView(foco, 15);
  }, [foco, mapa]);
  return null;
}

export default function SeletorLocal({ latitude, longitude, foco, aoEscolher }) {
  const marcado = latitude !== null && longitude !== null;

  return (
    <div className="reg-mapa">
      <MapContainer center={[-6.11, -38.2]} zoom={11} className="reg-mapa-leaflet">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
        <Cliques aoEscolher={aoEscolher} />
        <Foco foco={foco} />
        {marcado && (
          <CircleMarker
            center={[latitude, longitude]}
            radius={12}
            pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#c1543a", fillOpacity: 1 }}
          />
        )}
      </MapContainer>
      {!marcado && <span className="reg-mapa-dica">Clique no mapa para marcar o local</span>}
    </div>
  );
}