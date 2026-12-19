// A API guarda a hora no fuso UTC, mas manda sem avisar.
// O "Z" no final avisa o navegador, que converte para a hora local.
export function lerData(iso) {
  const temFuso = /(Z|[+-]\d{2}:?\d{2})$/.test(iso);
  return new Date(temFuso ? iso : `${iso}Z`);
}

// "Hoje, 14:32", "Ontem, 17:45" ou "12 nov, 16:05"
export function formatarDataHora(iso) {
  const data = lerData(iso);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  if (data.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (data.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;

  const dia = data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
  return `${dia}, ${hora}`;
}