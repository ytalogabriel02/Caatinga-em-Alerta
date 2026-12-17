import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { listarMunicipios } from "../../services/municipios";
import Icone from "../../components/common/Icone";
import "./Perfil.css";

const TIPOS = {
  cidadao: "Cidadão colaborador",
  monitor: "Monitor ambiental",
  administrador: "Administrador",
};

// "Maria Victória de Melo" vira "MM"
function iniciais(nome) {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [municipio, setMunicipio] = useState("");

  // a conta guarda só o id do município: busca o nome na lista
  useEffect(() => {
    if (!usuario?.municipio_id) return;
    listarMunicipios()
      .then((lista) => {
        const achado = lista.find((m) => m.id === usuario.municipio_id);
        if (achado) setMunicipio(`${achado.nome} — RN`);
      })
      .catch(() => {});
  }, [usuario]);

  if (!usuario) return null;

  function sair() {
    logout();
    navigate("/");
  }

  return (
    <div className="perfil">
      {/* ---------- faixa do topo ---------- */}
      <section className="perf-faixa">
        <div className="container">
          <span className="perf-eyebrow">Minha conta</span>
          <h1>Perfil e preferências</h1>
          <p>Gerencie seus dados e acompanhe sua participação na plataforma.</p>

          <div className="perf-quem">
            <span className="perf-avatar">{iniciais(usuario.nome_completo)}</span>
            <div>
              <b>{usuario.nome_completo}</b>
              <small>{TIPOS[usuario.tipo_usuario] ?? usuario.tipo_usuario}</small>
            </div>
          </div>
        </div>
      </section>

      <div className="container perf-corpo">
        {/* ---------- menu lateral ---------- */}
        <aside className="perf-menu">
          <span className="perf-item ativo">
            <Icone nome="usuario" tamanho={16} /> Perfil
          </span>
          <button type="button" className="perf-item perf-sair" onClick={sair}>
            <Icone nome="seta-esquerda" tamanho={16} /> Sair da conta
          </button>
        </aside>

        {/* ---------- dados ---------- */}
        <section className="perf-cartao">
          <span className="perf-eyebrow">Dados pessoais</span>
          <h2>Informações do perfil</h2>

          <div className="perf-campos">
            <div className="perf-campo">
              <label>Nome completo</label>
              <div>{usuario.nome_completo}</div>
            </div>
            <div className="perf-campo">
              <label>E-mail</label>
              <div>{usuario.email}</div>
            </div>
            <div className="perf-campo">
              <label>Município</label>
              <div>{municipio || "Não informado"}</div>
            </div>
            <div className="perf-campo">
              <label>Tipo de conta</label>
              <div>{TIPOS[usuario.tipo_usuario] ?? usuario.tipo_usuario}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}