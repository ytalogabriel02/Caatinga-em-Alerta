import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute({ children }) {
  const { logado, carregando } = useAuth();

  if (carregando) return <p>Carregando...</p>;
  if (!logado) return <Navigate to="/login" replace />;

  return children;
}