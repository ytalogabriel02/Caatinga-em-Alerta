// Envio de fotos do aparelho para o Cloudinary (serviço que guarda imagens).
// Não usa o ./api de propósito: o token do nosso site não deve ir para outro servidor.
const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD;
const PRESET = import.meta.env.VITE_CLOUDINARY_PRESET;

// sem as duas variáveis no .env, o botão de escolher foto não aparece
export const envioDisponivel = Boolean(CLOUD && PRESET);

// envia o arquivo e devolve o link da imagem
export async function enviarImagem(arquivo) {
  const dados = new FormData();
  dados.append("file", arquivo);
  dados.append("upload_preset", PRESET);

  const resposta = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body: dados,
  });
  if (!resposta.ok) throw new Error("Falha no envio da imagem");
  return (await resposta.json()).secure_url;
}

// diz se o link abre mesmo como imagem (um link de página devolve false)
export function carregaComoImagem(url) {
  return new Promise((resolver) => {
    const imagem = new Image();
    const limite = setTimeout(() => resolver(false), 10000);
    imagem.onload = () => {
      clearTimeout(limite);
      resolver(true);
    };
    imagem.onerror = () => {
      clearTimeout(limite);
      resolver(false);
    };
    imagem.src = url;
  });
}
