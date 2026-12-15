import { traduzir } from "./lib/i18n";
import { Entradas } from "./pages/Entradas";
import { PreferenciasProvider } from "./store/preferencias";
import { useIdiomaAtual } from "./lib/i18n";
import { NotasFiscais } from "./pages/NotasFiscais";
import { BrowserRouter, Navigate, Route, Routes, Link, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./store/auth";
import { ToastProvider } from "./store/toast";
import { Layout } from "./components/Layout";
import { Icon } from "./components/Icon";
import { Login } from "./pages/Login";
import { ConfirmarEmail, VerificarEmail } from "./pages/ConfirmacaoEmail";
import { Registro } from "./pages/Registro";
import { RegistroGoogle } from "./pages/RegistroGoogle";
import { Home } from "./pages/Home";
import { Sobre } from "./pages/Sobre";
import { Termos } from "./pages/Termos";
import { Privacidade } from "./pages/Privacidade";
import { Plataforma } from "./pages/Plataforma";
import { Dashboard } from "./pages/Dashboard";
import { Estoque } from "./pages/Estoque";
import { Movimentacoes } from "./pages/Movimentacoes";
import { Consumo } from "./pages/Consumo";
import { Desperdicio } from "./pages/Desperdicio";
import { Balanco } from "./pages/Balanco";
import { Catalogo } from "./pages/Catalogo";
import { Relatorios } from "./pages/Relatorios";
import { Backup } from "./pages/Backup";
import { Usuarios } from "./pages/Usuarios";
import { Ajuda } from "./pages/Ajuda";
import type { ReactNode } from "react";

function Splash() {
  return (
    <div className="splash">
      <div className="splash__logo">
        <img src="/logo_estoq_oficial.png" alt={traduzir("estoQ")} width={220} height={124} />
      </div>
      <p className="splash__text">{" "}{traduzir("Carregando estoQ…")}{" "}</p>
    </div>
  );
}

function AccessDenied() {
  return (
    <div className="empty" style={{ marginTop: 48 }}>
      <span className="empty__icon" aria-hidden="true">
        <Icon name="alert" size={30} />
      </span>
      <p className="empty__title">{" "}{traduzir("Esta área não está disponível para o seu perfil")}{" "}</p>
      <p className="empty__text">
        {" "}{traduzir("Cada perfil vê só o que precisa: o Operacional registra consumo, desperdício e contagens; o nutricionista analisa e o administrador configura.")}{" "}</p>
      <div className="empty__action">
        <Link to="/dashboard" className="btn btn--accent">
          {" "}{traduzir("Voltar à visão geral")}{" "}</Link>
      </div>
    </div>
  );
}

function Guarded({
  allow,
  children,
}: {
  allow: boolean;
  children: ReactNode;
}) {
  if (!allow) return <AccessDenied />;
  return <>{children}</>;
}

function AppRoutes() {
  useIdiomaAtual();
  const {
    user,
    ready,
    canMove,
    canReport,
    canSeeEstoque,
    canSeeCatalogo,
    isAdmin,
    isCozinha,
    isOperacional,
    canEnter,
    isPlataforma,
  } = useAuth();

  const location = useLocation();
  if (location.pathname === "/sobre") return <Sobre />;
  if (location.pathname === "/termos") return <Termos />;
  if (location.pathname === "/privacidade") return <Privacidade />;
  if (location.pathname === "/confirmar-email") return <ConfirmarEmail />;
  if (location.pathname === "/verificar-email") return <VerificarEmail />;
  if (location.pathname === "/acesso/google") {
    if (!ready) return <Splash />;
    return <Navigate to={user ? "/dashboard" : "/login?google=sessao"} replace />;
  }
  const publica = ["/", "/login", "/registro", "/registro/google"].includes(location.pathname);
  if (!ready && !publica) return <Splash />;

  // Sem sessão: só as telas públicas de entrada e cadastro.
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/registro/google" element={<RegistroGoogle />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // PLATAFORMA governa as cozinhas; não tem dados de uma loja específica.
  if (isPlataforma) {
    return (
      <Layout>
        <Routes>
          <Route path="/plataforma" element={<Plataforma />} />
          <Route path="/backup" element={<Backup />} />
          <Route path="/ajuda" element={<Ajuda />} />
          <Route path="/ajuda/:slug" element={<Ajuda />} />
          <Route path="*" element={<Navigate to="/plataforma" replace />} />
        </Routes>
      </Layout>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route
          path="/dashboard"
          element={isCozinha || isOperacional ? <Navigate to="/estoque" replace /> : <Dashboard />}
        />
        <Route
          path="/estoque"
          element={
            <Guarded allow={canSeeEstoque}>
              <Estoque />
            </Guarded>
          }
        />
        <Route
          path="/movimentacoes"
          element={
            <Guarded allow={isAdmin}>
              <Movimentacoes />
            </Guarded>
          }
        />
        <Route path="/entradas" element={<Guarded allow={canEnter}><Entradas /></Guarded>} />
        <Route path="/notas-fiscais" element={<Guarded allow={canEnter}><NotasFiscais /></Guarded>} />
        <Route
          path="/consumo"
          element={
            <Guarded allow={canMove}>
              <Consumo />
            </Guarded>
          }
        />
        <Route
          path="/desperdicio"
          element={
            <Guarded allow={canMove}>
              <Desperdicio />
            </Guarded>
          }
        />
        <Route
          path="/balanco"
          element={
            <Guarded allow={canMove}>
              <Balanco />
            </Guarded>
          }
        />
        <Route
          path="/relatorios"
          element={
            <Guarded allow={canReport}>
              <Relatorios />
            </Guarded>
          }
        />
        <Route
          path="/catalogo"
          element={
            <Guarded allow={canSeeCatalogo}>
              <Catalogo />
            </Guarded>
          }
        />
        <Route
          path="/usuarios"
          element={
            <Guarded allow={isAdmin}>
              <Usuarios />
            </Guarded>
          }
        />
        <Route path="/ajuda" element={<Ajuda />} />
        <Route path="/ajuda/:slug" element={<Ajuda />} />
        <Route
          path="/backup"
          element={
            <Guarded allow={isPlataforma}>
              <Backup />
            </Guarded>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <ToastProvider>
      {import.meta.env.VITE_AMBIENTE === "homologacao" && <div className="alertbanner alertbanner--warn" role="status">
        {" "}{traduzir("Homologação · use apenas dados de teste")}{" "}</div>}
      <AuthProvider>
        <PreferenciasProvider><BrowserRouter>
          <AppRoutes />
        </BrowserRouter></PreferenciasProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
