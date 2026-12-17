import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { cadastrar } from "../../services/auth";
import { listarMunicipios } from "../../services/municipios";
import "./Cadastro.css";

export default function Cadastro() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [municipioId, setMunicipioId] = useState("");
  const [municipios, setMunicipios] = useState([]);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // carrega os municípios uma vez, quando a página abre
  useEffect(() => {
    listarMunicipios()
      .then(setMunicipios)
      .catch(() => setMunicipios([])); // sem lista, o campo opcional fica vazio
  }, []);

  async function enviar(evento) {
    evento.preventDefault();
    setErro("");

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setEnviando(true);
    try {
      await cadastrar({
        nome_completo: nome,
        email,
        senha,
        municipio_id: municipioId ? Number(municipioId) : null,
      });
      await login(email, senha); // já deixa a pessoa logada
      navigate("/ocorrencias");
    } catch (e) {
      const status = e.response?.status;
      if (status === 409) {
        setErro("Este e-mail já está cadastrado.");
      } else if (status === 422 || status === 400) {
        setErro("Confira os dados informados.");
      } else {
        setErro("Não foi possível cadastrar. Tente de novo em instantes.");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="container">
      <section className="cartao-form">
        <h1>Criar conta</h1>
        <p className="subtitulo">Participe do monitoramento da Caatinga.</p>

        <form className="formulario" onSubmit={enviar}>
          {erro && <p className="mensagem-erro" role="alert">{erro}</p>}

          <div className="campo">
            <label htmlFor="nome">Nome completo</label>
            <input
              id="nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={6}
              required
            />
            <span className="campo-dica">Mínimo de 6 caracteres.</span>
          </div>

          <div className="campo">
            <label htmlFor="municipio">Município (opcional)</label>
            <select
              id="municipio"
              value={municipioId}
              onChange={(e) => setMunicipioId(e.target.value)}
            >
              <option value="">Prefiro não informar</option>
              {municipios.map((m) => (
                <option key={m.id} value={m.id}>{m.nome}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="botao botao-destaque" disabled={enviando}>
            {enviando ? "Cadastrando..." : "Cadastrar"}
          </button>
        </form>

        <p className="rodape-form">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </div>
  );
}