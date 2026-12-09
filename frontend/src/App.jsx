import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { api } from "./lib/api";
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

const PAINEL = "/admin/calculo";

export default function App() {
  const { pathname } = useLocation();
  // Modo somente admin (SOMENTE_ADMIN no servidor): o site público não é usado, tudo leva ao painel.
  // Em produção o servidor já redireciona as páginas; aqui cobre o Vite e a navegação dentro do app.
  const [somenteAdmin, setSomenteAdmin] = useState(false);
  useEffect(() => {
    api
      .config()
      .then((c) => setSomenteAdmin(!!c.somenteAdmin))
      .catch(() => {});
  }, []);
  const noPainel = pathname.startsWith("/admin");

  if (somenteAdmin) {
    return (
      <>
        <RouteEffects />
        <Routes>
          <Route path={PAINEL} element={<AdminCalculo somenteAdmin />} />
          <Route path="*" element={<Navigate to={PAINEL} replace />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <RouteEffects />
      {/* Cabeçalho fora das páginas: persiste entre rotas e anima a troca do item ativo. */}
      {!noPainel && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/usinagem" element={<Usinagem />} />
        <Route path="/orcamento" element={<Orcamento />} />
        <Route path="/contato" element={<Contato />} />
        <Route path={PAINEL} element={<AdminCalculo />} />
        <Route path="/admin" element={<Navigate to={PAINEL} replace />} />
        {Object.entries(LEGACY).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
