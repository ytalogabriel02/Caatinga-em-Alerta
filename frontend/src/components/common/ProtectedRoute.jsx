import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute({ children }) {
  const { logado, carregando } = useAuth();
  const { pathname } = useLocation();

  if (carregando) return <p>Carregando...</p>;
  // "de" guarda a página em que a pessoa estava, para o login voltar para ela
  if (!logado) return <Navigate to="/login" replace state={{ de: pathname }} />;

  return children;
}