import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import RouteEffects from "./components/RouteEffects";
import Home from "./pages/Home";
import Sobre from "./pages/Sobre";
import Produtos from "./pages/Produtos";
import Usinagem from "./pages/Usinagem";
import Orcamento from "./pages/Orcamento";
import Contato from "./pages/Contato";
import AdminCalculo from "./pages/admin/AdminCalculo";

// Rotas equivalentes aos antigos arquivos .html (os endereços antigos redirecionam).
const LEGACY = {
  "/index.html": "/",
  "/sobre.html": "/sobre",
  "/produtos.html": "/produtos",
  "/usinagem.html": "/usinagem",
  "/orcamento.html": "/orcamento",
  "/contato.html": "/contato",
};

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <RouteEffects />
      {/* Cabeçalho fora das páginas: persiste entre rotas e anima a troca do item ativo. */}
      {!pathname.startsWith("/admin") && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/usinagem" element={<Usinagem />} />
        <Route path="/orcamento" element={<Orcamento />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/admin/calculo" element={<AdminCalculo />} />
        {Object.entries(LEGACY).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
