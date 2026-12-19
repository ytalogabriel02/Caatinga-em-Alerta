import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../../components/common/Logo";
import Icone from "../../components/common/Icone";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const de = useLocation().state?.de; // página que pediu o login

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);

    try {
      await login(email, senha);
      navigate(de ?? "/", { replace: true });
    } catch (e) {
      if (e.response?.status === 401) {
        setErro("E-mail ou senha incorretos.");
      } else {
        setErro("Não foi possível entrar. Tente de novo em instantes.");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <aside className="login-painel">
        <Logo claro />

        <div className="login-citacao">
          <span className="login-eyebrow login-eyebrow-dourado">Área de monitoramento</span>
          <h2>“Preservar começa por enxergar o que está acontecendo.”</h2>
          <p>Uma plataforma construída com a comunidade e para a comunidade.</p>
        </div>

        <span className="login-local">
          <Icone nome="pino" tamanho={14} />
          Alto Oeste Potiguar · RN
        </span>
      </aside>

      <main className="login-lado">
        <div className="login-conteudo">
          <Link to="/" className="login-voltar">
            <Icone nome="seta-esquerda" tamanho={14} />
            Voltar ao site
          </Link>

          <span className="login-icone">
            <Icone nome="cadeado" tamanho={20} />
          </span>

          <span className="login-eyebrow">Bem-vindo de volta</span>
          <h1>Acesse sua conta.</h1>
          <p className="login-subtitulo">
                        {de
              ? "Entre para continuar."
              : "Entre para acompanhar denúncias, validar registros e colaborar com o monitoramento."}
          </p>

          <form className="login-form" onSubmit={enviar}>
            {erro && <p className="mensagem-erro" role="alert">{erro}</p>}

            <div className="login-campo">
              <label htmlFor="email">E-mail</label>
              <div className="login-entrada">
                <span className="login-entrada-icone"><Icone nome="usuario" tamanho={16} /></span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="login-campo">
              <div className="login-campo-topo">
                <label htmlFor="senha">Senha</label>
                <a href="#senha" className="login-esqueci">Esqueci minha senha</a>
              </div>
              <div className="login-entrada">
                <span className="login-entrada-icone"><Icone nome="cadeado" tamanho={16} /></span>
                <input
                  id="senha"
                  type={mostrarSenha ? "text" : "password"}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="login-olho"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  <Icone nome="olho" tamanho={16} />
                </button>
              </div>
            </div>

            <label className="login-manter">
              <input type="checkbox" defaultChecked />
              Manter conectado neste dispositivo
            </label>

            <button type="submit" className="botao botao-destaque login-botao" disabled={enviando}>
              {enviando ? "Entrando..." : "Entrar na plataforma"}
              <Icone nome="seta-direita" tamanho={16} />
            </button>
          </form>

          <p className="login-rodape">
            Ainda não possui acesso? <Link to="/cadastro">Crie sua conta</Link>
          </p>
        </div>
      </main>
    </div>
  );
}