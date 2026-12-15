import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Inicio from "./pages/Inicio/Inicio";
import Login from "./pages/Login/Login";
import Cadastro from "./pages/Cadastro/Cadastro";
import Ocorrencias from "./pages/Ocorrencias/Ocorrencias";
import OcorrenciaDetalhe from "./pages/OcorrenciaDetalhe/OcorrenciaDetalhe";
import RegistrarOcorrencia from "./pages/RegistrarOcorrencia/RegistrarOcorrencia";
import Mapa from "./pages/Mapa/Mapa";
import Educacao from "./pages/Educacao/Educacao";
import Perfil from "./pages/Perfil/Perfil";
import NotFound from "./pages/NotFound/NotFound";

export default function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/ocorrencias" element={<Ocorrencias />} />
        <Route path="/ocorrencias/:id" element={<OcorrenciaDetalhe />} />
        <Route path="/registrar" element={<ProtectedRoute><RegistrarOcorrencia /></ProtectedRoute>} />
        <Route path="/mapa" element={<Mapa />} />
        <Route path="/educacao" element={<Educacao />} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}