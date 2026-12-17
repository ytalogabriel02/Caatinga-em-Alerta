import { Link } from "react-router-dom";

// claro = versão branca e dourada, para fundos escuros
export default function Logo({ claro = false }) {
  return (
    <Link to="/" className={claro ? "logo logo-claro" : "logo"}>
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 20a17 17 0 1 1 17 17L7 38.5a2 2 0 0 1-2-1.8z" />
        <path d="M14 26c-2-7 4-13 13-13 1 9-5 15-11 12M14 28c2-5 5-8 9-10" />
      </svg>
      <span className="logo-texto">
        <strong>Caatinga</strong>
        <span>em Alerta</span>
      </span>
    </Link>
  );
}
