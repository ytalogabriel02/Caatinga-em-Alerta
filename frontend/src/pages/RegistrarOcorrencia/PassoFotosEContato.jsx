import { useState } from "react";
import Icone from "../../components/common/Icone";
import { carregaComoImagem, enviarImagem, envioDisponivel } from "../../services/imagens";

const MAX_FOTOS = 5;
const MAX_MB = 10;

export default function PassoFotosEContato({ dados, erros, alterar }) {
  const [link, setLink] = useState("");
  const [erroLink, setErroLink] = useState("");

  const ocupado = Boolean(dados.enviandoFoto);

  async function adicionarLink() {
    const url = link.trim();
    if (!/^https?:\/\/.{3,}/.test(url) || url.length > 500) {
      setErroLink("Cole um endereço de imagem que comece com http:// ou https://.");
    } else if (dados.fotos.includes(url)) {
      setErroLink("Essa imagem já foi adicionada.");
    } else if (dados.fotos.length >= MAX_FOTOS) {
      setErroLink(`Você pode adicionar até ${MAX_FOTOS} fotos.`);
    } else {
      alterar("enviandoFoto", true);
      setErroLink("");
      if (await carregaComoImagem(url)) {
        alterar("fotos", [...dados.fotos, url]);
        setLink("");
      } else {
        setErroLink('Esse link não abre uma imagem. Use a opção "Copiar endereço da imagem".');
      }
      alterar("enviandoFoto", false);
    }
  }

  async function escolherArquivos(evento) {
    const arquivos = [...evento.target.files];
    evento.target.value = ""; // permite escolher o mesmo arquivo de novo
    setErroLink("");

    if (dados.fotos.length + arquivos.length > MAX_FOTOS) {
      setErroLink(`Você pode adicionar até ${MAX_FOTOS} fotos.`);
      return;
    }

    alterar("enviandoFoto", true);
    let fotos = dados.fotos;
    for (const arquivo of arquivos) {
      if (!arquivo.type.startsWith("image/") || arquivo.size > MAX_MB * 1024 * 1024) {
        setErroLink(`Escolha apenas imagens de até ${MAX_MB} MB.`);
        continue;
      }
      try {
        fotos = [...fotos, await enviarImagem(arquivo)];
        alterar("fotos", fotos);
      } catch {
        setErroLink("Não foi possível enviar a foto. Tente de novo.");
      }
    }
    alterar("enviandoFoto", false);
  }

  function removerFoto(url) {
    alterar("fotos", dados.fotos.filter((f) => f !== url));
  }

  return (
    <>
      <header className="reg-passo-topo">
        <span className="reg-numero">03</span>
        <div>
          <span className="reg-eyebrow">Evidências e envio</span>
          <h2>Finalize o registro.</h2>
          <p>Para enviar é só revisar. Fotos ajudam na validação.</p>
        </div>
      </header>

      {/* ---------- fotos ---------- */}
      <div className="reg-fotos">
        <Icone nome="camera" tamanho={26} />
        <b>{envioDisponivel ? "Adicione fotos da ocorrência" : "Cole o link das fotos da ocorrência"}</b>
        <small>Até {MAX_FOTOS} imagens</small>
        {envioDisponivel && (
          <>
            <label className="reg-btn reg-btn-destaque reg-btn-pequeno reg-arquivo">
              <Icone nome="camera" tamanho={14} /> Escolher foto
              <input type="file" accept="image/*" multiple onChange={escolherArquivos} disabled={ocupado} />
            </label>
            <small>ou cole o link de uma imagem que já está na internet</small>
          </>
        )}
        <div className="reg-fotos-linha">
          <input
            type="url"
            placeholder="https://..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                adicionarLink();
              }
            }}
          />
          <button type="button" className="reg-btn reg-btn-contorno reg-btn-pequeno" onClick={adicionarLink} disabled={ocupado}>
            <Icone nome="mais" tamanho={14} /> Adicionar imagem
          </button>
        </div>
        {ocupado && <small role="status">Aguarde, carregando a imagem...</small>}
        {erroLink && <span className="reg-erro">{erroLink}</span>}

        {dados.fotos.length > 0 && (
          <ul className="reg-fotos-lista">
            {dados.fotos.map((url) => (
              <li key={url}>
                <img src={url} alt="" />
                <span>{url}</span>
                <button type="button" onClick={() => removerFoto(url)} disabled={ocupado} aria-label="Remover foto">
                  <Icone nome="fechar" tamanho={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ---------- identificação ---------- */}
      <div className="reg-identificar">
        <Icone nome="usuario" tamanho={18} />
        <div>
          <b>Deseja se identificar?</b>
          <small>Marque para que seu nome não seja associado ao registro.</small>
        </div>
        <label className="reg-check">
          <input type="checkbox" checked={dados.anonima} onChange={(e) => alterar("anonima", e.target.checked)} />
          Enviar anonimamente
        </label>
      </div>

      {/* ---------- declaração ---------- */}
      <label className="reg-check reg-declaro">
        <input type="checkbox" checked={dados.declaro} onChange={(e) => alterar("declaro", e.target.checked)} />
        Declaro que as informações fornecidas são verdadeiras e autorizo o uso para monitoramento e conscientização ambiental.
      </label>
      {erros.declaro && <span className="reg-erro">{erros.declaro}</span>}

      <div className="reg-antes">
        <Icone nome="escudo" tamanho={18} />
        <div>
          <b>Antes de publicar</b>
          <p>Cada ocorrência passa por validação da equipe. Dados pessoais nunca são exibidos publicamente.</p>
        </div>
      </div>
    </>
  );
}