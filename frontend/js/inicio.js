// Início e Educação: busca dados na API e, se ela estiver desligada, mostra um texto de exemplo.
const API = "http://127.0.0.1:8000";

async function pegar(caminho) {
  const resposta = await fetch(API + caminho);
  if (!resposta.ok) throw new Error("Erro " + resposta.status);
  return resposta.json();
}

function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

// ---------- Página inicial ----------
async function carregarInicio() {
  const alvo = document.getElementById("destaques");
  if (!alvo) return;
  try {
    const conteudos = await pegar("/conteudos-educativos?limit=3");
    alvo.innerHTML = conteudos.map(c =>
      `<div class="card"><span class="tag">${escapar(c.categoria)}</span>
       <h3>${escapar(c.titulo)}</h3><p>${escapar(c.corpo).slice(0, 140)}...</p></div>`).join("");
  } catch (erro) {
    alvo.innerHTML = '<div class="aviso">Não foi possível carregar os conteúdos. A API está ligada?</div>';
  }
  // Contagem de ocorrências: só funciona depois que o João criar /ocorrencias/resumo.
  try {
    const resumo = await pegar("/ocorrencias/resumo");
    document.getElementById("total-ocorrencias").textContent = resumo.total;
  } catch (erro) {
    document.getElementById("total-ocorrencias").textContent = "–";
  }
}

// ---------- Página de educação ----------
async function carregarEducacao() {
  const alvo = document.getElementById("trilhas");
  if (!alvo) return;
  try {
    const [trilhas, conteudos] = await Promise.all([
      pegar("/trilhas-aprendizagem"), pegar("/conteudos-educativos"),
    ]);
    trilhas.sort((a, b) => a.ordem_exibicao - b.ordem_exibicao);
    alvo.innerHTML = trilhas.map(t => {
      const itens = conteudos.filter(c => c.trilha_id === t.id);
      return `<h2>${escapar(t.titulo)}</h2><div class="cards">` + itens.map(c =>
        `<div class="card"><span class="tag">${escapar(c.categoria)}</span>
         <h3>${escapar(c.titulo)}</h3><p>${escapar(c.corpo)}</p></div>`).join("") + "</div>";
    }).join("");
  } catch (erro) {
    alvo.innerHTML = '<div class="aviso">Não foi possível carregar a página. Ligue a API e rode o seed_educacao.</div>';
  }
}

carregarInicio();
carregarEducacao();
