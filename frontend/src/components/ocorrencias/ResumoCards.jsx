import Icone from "../common/Icone";

// "8" vira "08", como no protótipo
function doisDigitos(n) {
  return n === undefined || n === null ? "–" : String(n).padStart(2, "0");
}

export default function ResumoCards({ resumo }) {
  const porcentagem =
    resumo && resumo.total > 0
      ? `${Math.round((resumo.confirmadas / resumo.total) * 100)}% dos registros`
      : "—";

  const cards = [
    { icone: "chama", classe: "oc-icone-chama", valor: resumo?.total, rotulo: "Registros no total", apoio: "Na plataforma" },
    { icone: "chama", classe: "oc-icone-ambar", valor: resumo?.em_validacao, rotulo: "Em validação", apoio: "Aguardando análise" },
    { icone: "check", classe: "oc-icone-verde", valor: resumo?.confirmadas, rotulo: "Confirmadas", apoio: porcentagem },
    { icone: "escudo", classe: "oc-icone-escuro", valor: resumo?.encaminhadas, rotulo: "Encaminhadas", apoio: "Para órgãos responsáveis" },
  ];

  return (
    <div className="oc-resumo">
      {cards.map((c) => (
        <div className="oc-resumo-card" key={c.rotulo}>
          <span className={`oc-resumo-icone ${c.classe}`}>
            <Icone nome={c.icone} tamanho={20} />
          </span>
          <div>
            <p className="oc-resumo-linha">
              <strong>{doisDigitos(c.valor)}</strong>
              <span>{c.rotulo}</span>
            </p>
            <small>{c.apoio}</small>
          </div>
        </div>
      ))}
    </div>
  );
}