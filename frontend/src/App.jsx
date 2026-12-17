// os estilos globais vêm primeiro, para o CSS de cada componente poder ajustá-los
import "./styles/variaveis.css";
import "./styles/base.css";
import "./styles/componentes.css";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
