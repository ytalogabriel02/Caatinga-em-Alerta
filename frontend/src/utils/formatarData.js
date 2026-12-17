// "Hoje, 14:32", "Ontem, 17:45" ou "12 nov, 16:05"
export function formatarDataHora(iso) {
  const data = new Date(iso);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  if (data.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (data.toDateString() === ontem.toDateString()) return `Ontem, ${hora}`;

  const dia = data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
  return `${dia}, ${hora}`;
}