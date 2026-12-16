// A API guarda a categoria como código (sem acento). Aqui ela vira o texto mostrado na tela.
const ROTULOS = {
  bioma: "Bioma",
  impactos: "Impactos",
  prevencao: "Prevenção",
};

export function rotuloCategoria(categoria) {
  return ROTULOS[categoria] ?? categoria;
}
