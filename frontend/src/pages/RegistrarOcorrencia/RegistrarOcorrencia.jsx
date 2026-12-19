import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { criarOcorrencia, adicionarFoto } from "../../services/ocorrencias";
import { apagarRascunho, lerRascunho, salvarRascunho } from "../../utils/rascunho";
import Icone from "../../components/common/Icone";
import PassoOqueAconteceu from "./PassoOqueAconteceu";
import PassoOndeEQuando from "./PassoOndeEQuando";
import PassoFotosEContato from "./PassoFotosEContato";
import "./RegistrarOcorrencia.css";

const PASSOS = [
  { titulo: "O que aconteceu", apoio: "Tipo e descrição" },
  { titulo: "Onde aconteceu", apoio: "Município e local" },
  { titulo: "Fotos e envio", apoio: "Evidências e envio" },
];

// Valores com que o formulário começa
function criarDadosIniciais() {
  return {
    // passo 1
    tipo_id: null,
    titulo: "",
    descricao: "",
    nivel_risco: "",
    // passo 2
    municipio_id: "",
    latitude: null,
    longitude: null,
    // passo 3
    fotos: [],
    enviandoFoto: false,
    anonima: false,
    declaro: false,
    // preenchido depois que a API cria a ocorrência
    criada_id: null,
  };
}

// Devolve { campo: "mensagem" }. Vazio = tudo certo.
function validar(passo, dados) {
  const erros = {};
  if (passo === 1) {
    if (!dados.tipo_id) erros.tipo_id = "Escolha o tipo de ocorrência.";
    if (dados.titulo.trim().length < 3) erros.titulo = "Escreva um título com pelo menos 3 letras.";
    if (dados.descricao.trim().length < 10) erros.descricao = "Descreva com pelo menos 10 caracteres.";
    if (!dados.nivel_risco) erros.nivel_risco = "Selecione o nível de risco.";
  }
  if (passo === 2) {
    if (!dados.municipio_id) erros.municipio_id = "Selecione o município.";
    if (dados.latitude === null) erros.latitude = "Marque o local da ocorrência no mapa.";
  }
  if (passo === 3) {
    if (dados.enviandoFoto) erros.declaro = "Espere a foto terminar de carregar.";
    else if (!dados.declaro) erros.declaro = "Marque a declaração para enviar.";
  }
  return erros;
}

export default function RegistrarOcorrencia() {
  const navigate = useNavigate();
  // se havia um rascunho (a sessão venceu ou a página recarregou), continua dele
  const [passo, setPasso] = useState(() => lerRascunho()?.passo ?? 1);
  const [dados, setDados] = useState(() => lerRascunho()?.dados ?? criarDadosIniciais());
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const terminou = useRef(false);

  // guarda o rascunho a cada mudança, até a pessoa enviar ou cancelar
  useEffect(() => {
    if (!terminou.current) {
      salvarRascunho({ passo, dados: { ...dados, enviandoFoto: false } });
    }
  }, [passo, dados]);

  function alterar(campo, valor) {
    setDados((antigo) => ({ ...antigo, [campo]: valor }));
    setErros((antigo) => ({ ...antigo, [campo]: undefined }));
  }

  function continuar() {
    const novosErros = validar(passo, dados);
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }
    setErros({});
    setPasso(passo + 1);
  }

  // apaga o rascunho e sai da página
  function sair(destino) {
    terminou.current = true;
    apagarRascunho();
    navigate(destino);
  }

  function voltarOuCancelar() {
    if (dados.criada_id) sair(`/ocorrencias/${dados.criada_id}`);
    else if (passo === 1) sair("/ocorrencias");
    else setPasso(passo - 1);
  }

  async function enviar() {
    const novosErros = validar(3, dados);
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setEnviando(true);
    setErroEnvio("");
    try {
      // numa nova tentativa a ocorrência já existe: só faltam as fotos
      let id = dados.criada_id;
      if (!id) {
        const criada = await criarOcorrencia({
          titulo: dados.titulo.trim(),
          descricao: dados.descricao.trim(),
          tipo_id: dados.tipo_id,
          municipio_id: Number(dados.municipio_id),
          latitude: Number(dados.latitude.toFixed(6)),
          longitude: Number(dados.longitude.toFixed(6)),
          nivel_risco: dados.nivel_risco,
          anonima: dados.anonima,
        });
        id = criada.id;
        alterar("criada_id", id);
      }

      // as fotos são enviadas uma a uma; as que falharem ficam na lista
      const falharam = [];
      for (let i = 0; i < dados.fotos.length; i++) {
        try {
          await adicionarFoto(id, dados.fotos[i], i + 1);
        } catch {
          falharam.push(dados.fotos[i]);
        }
      }

      if (falharam.length > 0) {
        alterar("fotos", falharam);
        setErroEnvio(
          `A ocorrência foi registrada, mas ${falharam.length} foto(s) não foram enviadas. Tente de novo ou continue sem elas.`,
        );
      } else {
        sair(`/ocorrencias/${id}`);
      }
    } catch (e) {
      // se a sessão venceu (401), o ProtectedRoute leva para o login e o rascunho fica guardado
      if (e.response?.status === 422) setErroEnvio("Algum campo está inválido. Volte e revise os passos.");
      else setErroEnvio("Não foi possível enviar. Tente de novo em instantes.");
    } finally {
      setEnviando(false);
    }
  }

  const ultimo = passo === PASSOS.length;

  return (
    <div className="registrar">
      {/* ---------- faixa do título ---------- */}
      <section className="reg-faixa">
        <div className="container reg-faixa-conteudo">
          <div>
            <span className="reg-eyebrow">Participação comunitária</span>
            <h1>Registrar ocorrência</h1>
            <p>Sua observação ajuda a formar um retrato mais preciso das ameaças à Caatinga.</p>
          </div>
          <div className="reg-seguranca">
            <Icone nome="escudo" tamanho={20} />
            <div>
              <b>Sua segurança vem primeiro.</b>
              <p>Não se aproxime do fogo ou de áreas de risco para obter fotos.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container reg-corpo">
        {/* ---------- etapas ---------- */}
        <aside className="reg-etapas">
          <ol>
            {PASSOS.map((p, i) => {
              const numero = i + 1;
              const estado = numero < passo ? "feita" : numero === passo ? "atual" : "pendente";
              return (
                <li key={p.titulo} className={estado}>
                  <span className="reg-bolinha">
                    {estado === "feita" ? <Icone nome="check" tamanho={14} /> : numero}
                  </span>
                  <div>
                    <b>{p.titulo}</b>
                    <small>{p.apoio}</small>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="reg-protegidos">
            <Icone nome="cadeado" tamanho={16} />
            <div>
              <b>Dados protegidos</b>
              <p>Suas informações pessoais não serão exibidas publicamente.</p>
            </div>
          </div>
        </aside>

        {/* ---------- cartão do passo + botões ---------- */}
        <div className="reg-principal">
          <section className="reg-cartao">
            {passo === 1 && <PassoOqueAconteceu dados={dados} erros={erros} alterar={alterar} />}
            {passo === 2 && <PassoOndeEQuando dados={dados} erros={erros} alterar={alterar} />}
            {passo === 3 && <PassoFotosEContato dados={dados} erros={erros} alterar={alterar} />}
          </section>

                    <div className="reg-botoes">
            <button type="button" className="reg-btn reg-btn-contorno" onClick={voltarOuCancelar} disabled={enviando}>
              {dados.criada_id
                ? "Continuar sem as fotos"
                : passo === 1
                  ? "Cancelar"
                  : <><Icone nome="seta-esquerda" tamanho={16} /> Voltar</>}
            </button>
            <span className="reg-etapa-texto">Etapa {passo} de {PASSOS.length}</span>
            <button
              type="button"
              className="reg-btn reg-btn-destaque"
              onClick={ultimo ? enviar : continuar}
              disabled={enviando}
            >
              {ultimo ? (
                <>{enviando ? "Enviando..." : dados.criada_id ? "Tentar de novo" : "Enviar ocorrência"} <Icone nome="check" tamanho={16} /></>
              ) : (
                <>Continuar <Icone nome="seta-direita" tamanho={16} /></>
              )}
            </button>
          </div>
          {erroEnvio && <p className="reg-erro reg-erro-envio" role="alert">{erroEnvio}</p>}
        </div>
      </div>
    </div>
  );
}