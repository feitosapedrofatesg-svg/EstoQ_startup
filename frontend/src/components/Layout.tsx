import { traduzir } from "../lib/i18n";
import { Configuracoes } from "./Configuracoes";
import { mensagemErro } from "../lib/api";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";
import type { AlertaDTO, Perfil } from "../lib/types";
import { PERFIL_LABEL } from "../lib/perfis";
import { Icon, type IconName } from "./Icon";
import { fmtDateTime, diasAtrasISO, hojeISO } from "../lib/format";
import { useToast } from "../store/toast";
import { prefetchar, useFetch, updateCache } from "../lib/hooks";
import { assinarFalhasCache, possuiFalhasCache, tentarNovamenteCache } from "../lib/cache";
import { Button, Confirm } from "./UI";
import { iniciarSincronizacao } from "../lib/sincronizacao";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  end?: boolean;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

function buildNav(perfil: Perfil): NavGroup[] {
  if (perfil === "PLATAFORMA") {
    return [
      {
        heading: "Plataforma",
        items: [{ to: "/plataforma", label: "Restaurantes", icon: "store", end: true },
          { to: "/backup", label: "Backup completo", icon: "archive" }],
      },
    ];
  }
  // O dashboard fica disponível para ADMIN e NUTRICIONISTA. A cozinha cai
  // direto no estoque porque não usa o dashboard de visão geral.
  const operacao: NavItem[] = [];
  if (perfil === "ADMIN") {
    operacao.push(
      { to: "/dashboard", label: "Visão geral", icon: "dashboard", end: true },
      { to: "/estoque", label: "Estoque", icon: "boxes" },
      { to: "/consumo", label: "Consumo", icon: "check-circle" },
      { to: "/desperdicio", label: "Desperdício", icon: "trash" },
      { to: "/movimentacoes", label: "Movimentações", icon: "arrows" },
      { to: "/balanco", label: "Balanço físico", icon: "scale" }
    );
  } else if ((perfil === "COZINHA" || perfil === "OPERACIONAL")) {
    operacao.push(
      { to: "/estoque", label: "Estoque", icon: "boxes" },
      { to: "/consumo", label: "Consumo", icon: "check-circle" },
      { to: "/desperdicio", label: "Desperdício", icon: "trash" },
      { to: "/balanco", label: "Balanço físico", icon: "scale" }
    );
  } else {
    operacao.push({ to: "/dashboard", label: "Visão geral", icon: "dashboard", end: true });
  }

  if (perfil === "OPERACIONAL") operacao.push(
    { to: "/entradas", label: "Entradas", icon: "plus" },
    { to: "/notas-fiscais", label: "Importar nota fiscal", icon: "arrows" }
  );
  const groups: NavGroup[] = [{ heading: "Operação", items: operacao }];

  if (perfil === "ADMIN" || perfil === "NUTRICIONISTA") {
    groups.push({
      heading: "Análise",
      items: [{ to: "/relatorios", label: "Relatórios e CMV", icon: "chart" }],
    });
  }
  if (perfil === "ADMIN") {
    groups.push({
      heading: "Administração",
      items: [
        { to: "/catalogo", label: "Catálogo", icon: "tags" },
        { to: "/usuarios", label: "Usuários", icon: "users" },
      ],
    });
  } else if ((perfil === "COZINHA" || perfil === "OPERACIONAL")) {
    groups.push({
      heading: "Consulta",
      items: [{ to: "/catalogo", label: "Catálogo", icon: "tags" }],
    });
  }
  return groups;
}

function Brand() {
  return (
    <Link to="/dashboard" className="brand" aria-label={traduzir("estoQ — início")}>
      <span className="brand__logo">
        <img src="/logo_estoq_oficial.png" alt={traduzir("estoQ — Controle o desperdício do seu restaurante")} width={220} height={124} />
      </span>
    </Link>
  );
}

function RoleLabel({ perfil }: { perfil: Perfil }) {
  return <span className="role-tag role-tag--plataforma">{traduzir(PERFIL_LABEL[perfil])}</span>;
}

function AlertBell() {
  const [open, setOpen] = useState(false);
  const { data: total } = useFetch<number>("/api/alertas/abertos");
  const { data: lista, loading, setData } = useFetch<AlertaDTO[]>(open ? "/api/alertas?visualizado=false" : null);
  const [vistos, setVistos] = useState<Set<number>>(new Set());
  const [marcando, setMarcando] = useState<number | null>(null);
  const trava = useRef(false);
  const liberar = useRef<number>();
  const alerts = (lista ?? []).filter(a => !vistos.has(a.id));
  const count = open && lista ? alerts.length : total ?? 0;
  const boxRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const openPanel = () => setOpen(o => !o);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const markSeen = async (id: number) => {
    // A trava síncrona protege também dois cliques antes de o React atualizar o botão.
    if (trava.current) return;
    trava.current = true;
    setMarcando(id);
    // A leitura do alerta é reversível: retire já da tela e restaure se a gravação falhar.
    setVistos(prev => new Set(prev).add(id));
    try {
      await api.put(`/api/alertas/${id}/visualizado`);
      const remover = (dados: AlertaDTO[]) => dados.filter(a => a.id !== id);
      setData(prev => prev ? remover(prev) : prev);
      updateCache<AlertaDTO[]>("/api/alertas?visualizado=false", remover);
    } catch (e) {
      setVistos(prev => { const atual = new Set(prev); atual.delete(id); return atual; });
      toast.error(traduzir("Não foi possível atualizar"), mensagemErro(e));
    } finally {
      // A linha seguinte muda de posição: não deixe o segundo clique atingir outro alerta.
      liberar.current = window.setTimeout(() => { trava.current = false; setMarcando(null); }, 500);
    }
  };

  useEffect(() => () => window.clearTimeout(liberar.current), []);

  return (
    <div className="bell" ref={boxRef}>
      <button
        className="bell__btn btn--raised topbar__action"
        onClick={openPanel}
        aria-label={traduzir("Alertas{0}",{0:count ? `, ${count} novos` : ""})}
        aria-expanded={open}
      >
        <Icon name="bell" size={20} />
        {count > 0 && <span className="bell__badge" aria-hidden="true" />}
      </button>
      {open && (
        <div className="bell__panel" role="dialog" aria-label={traduzir("Central de alertas")}>
          <p className="bell__title">{" "}{traduzir("Central de alertas")}{" "}</p>
          {marcando !== null && <p className="muted" role="status">{" "}{traduzir("Marcando alerta como visto…")}{" "}</p>}
          {loading ? (
            <p className="muted" style={{ padding: "12px 0" }}>
              {" "}{traduzir("Carregando…")}{" "}</p>
          ) : alerts.length === 0 ? (
            <p className="muted" style={{ padding: "12px 0" }}>
              {" "}{traduzir("Nada em aberto. Tudo tranquilo por aqui.")}{" "}</p>
          ) : (
            <ul className="bell__list">
              {alerts.map((a) => (
                <li key={a.id} className="bell__item">
                  <div className="bell__item-body">
                    <p className="bell__msg">{traduzir(a.mensagem)}</p>
                    <p className="bell__time">{fmtDateTime(a.dataGeracao)}</p>
                  </div>
                  <button className="bell__seen btn--raised" disabled={marcando !== null} onClick={() => markSeen(a.id)}>
                    {marcando === a.id ? traduzir("Marcando…") : traduzir("Marcar como visto")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout, isAdmin, isCozinha } = useAuth();
  const [saida, setSaida] = useState<"fechada" | "confirmando" | "saindo">("fechada");
  const [navOpen, setNavOpen] = useState(false);
  const [compacto, setCompacto] = useState(() => window.matchMedia("(max-width: 1280px)").matches);
  const [menuRecolhido, setMenuRecolhido] = useState(() => {
    try { return localStorage.getItem("estoq.menuRecolhido") === "true"; }
    catch { return false; }
  });
  const menuRef = useRef<HTMLButtonElement>(null);
  const menuExpandido = compacto ? navOpen : !menuRecolhido;
  const rotuloMenu = compacto
    ? (navOpen ? "Fechar menu" : "Abrir menu")
    : (menuRecolhido ? "Expandir menu" : "Minimizar menu");

  useEffect(() => {
    const faixa = window.matchMedia("(max-width: 1280px)");
    const atualizar = () => {
      setCompacto(faixa.matches);
      setNavOpen(false);
    };
    faixa.addEventListener("change", atualizar);
    return () => faixa.removeEventListener("change", atualizar);
  }, []);

  useEffect(() => {
    if (!compacto || !navOpen || saida !== "fechada") return;
    const fechar = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavOpen(false);
        menuRef.current?.focus();
      }
    };
    document.addEventListener("keydown", fechar);
    return () => document.removeEventListener("keydown", fechar);
  }, [compacto, navOpen, saida]);

  const alternarMenu = () => {
    if (compacto) { setNavOpen(aberto => !aberto); return; }
    const recolhido = !menuRecolhido;
    setMenuRecolhido(recolhido);
    try { localStorage.setItem("estoq.menuRecolhido", String(recolhido)); }
    catch { /* O menu continua funcionando sem armazenamento disponível. */ }
  };
  const [falhaCache, setFalhaCache] = useState(possuiFalhasCache);
  useEffect(() => assinarFalhasCache(() => setFalhaCache(possuiFalhasCache())), []);
  useEffect(() => {
    if (user && user.perfil !== "PLATAFORMA" && user.restauranteId) return iniciarSincronizacao();
  }, [user?.id, user?.restauranteId, user?.perfil]);

  // Pré-carrega no cache SWR as telas principais do perfil, pra troca de
  // página não re-buscar tudo do zero. O dashboard é só de ADMIN e
  // NUTRICIONISTA, então a cozinha não gasta requisição com ele.
  useEffect(() => {
    if (!user) return;
    if (isAdmin || user.perfil === "NUTRICIONISTA") void prefetchar(`/api/dashboard/resumo?${new URLSearchParams({ inicio: diasAtrasISO(30), fim: hojeISO() })}`);
    if (isAdmin || isCozinha) {
      void prefetchar("/api/estoque/pagina?q=&somenteBaixo=false&somenteAbertos=false&situacao=TODOS&page=0&size=25");
      void prefetchar("/api/balancos/pagina?page=0&size=25");
      void prefetchar("/api/produtos-abertos?finalizado=false");
    }
  }, [user, isAdmin, isCozinha]);

  if (!user) return null;
  const perfil = user.perfil;
  const nav = buildNav(perfil);
  const showBell = isAdmin || isCozinha || user.perfil === "OPERACIONAL";
  const botaoMenu = (
    <button
      ref={menuRef}
      type="button"
      className={`menu-toggle ${compacto ? "topbar__menu" : "shell__menu-toggle"}`}
      onClick={alternarMenu}
      aria-label={traduzir(rotuloMenu)}
      title={traduzir(rotuloMenu)}
      aria-controls="menu-principal"
      aria-expanded={menuExpandido}
    >
      <Icon name={compacto ? "menu" : menuExpandido ? "chevron-left" : "chevron-right"} size={compacto ? 22 : 18} />
    </button>
  );

  return (
    <div className={`shell ${menuRecolhido ? "shell--menu-recolhido" : ""}`}>
      <button
        className="shell__scrim"
        aria-label={traduzir("Fechar menu")}
        onClick={() => { setNavOpen(false); menuRef.current?.focus(); }}
        tabIndex={compacto && navOpen ? 0 : -1}
        aria-hidden={!compacto || !navOpen}
      />
      <aside id="menu-principal" className={`sidebar ${navOpen ? "sidebar--open" : ""}`} aria-hidden={!menuExpandido}>
        <Brand />
        <nav className="sidebar__nav" aria-label={traduzir("Navegação principal")}>
          {nav.map((g) => (
            <div key={traduzir(g.heading)} className="navgroup">
              <p className="navgroup__heading">{traduzir(g.heading)}</p>
              <ul className="navgroup__list">
                {g.items.map((it) => (
                  <li key={it.to}>
                    <NavLink
                      to={it.to}
                      end={it.end}
                      onClick={() => setNavOpen(false)}
                      className={({ isActive }) =>
                        `navitem ${isActive ? "navitem--active" : ""} ${isActive && it.to === "/desperdicio" ? "navitem--active-danger" : ""}`
                      }
                    >
                      <Icon name={it.icon} size={18} />
                      <span>{traduzir(it.label)}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="sidebar__user">
          <div className="sidebar__user-name">
            <span className="avatar" aria-hidden="true">
              {user.nome
                .split(" ")
                .slice(0, 2)
                .map((p) => p[0])
                .join("")
                .toUpperCase()}
            </span>
            <div className="sidebar__user-meta">
              <strong>{user.nome}</strong>
              <RoleLabel perfil={perfil} />
            </div>
          </div>
          <button type="button" className="sidebar__logout btn--raised" onClick={() => setSaida("confirmando")} aria-label={traduzir("Sair da conta")}>
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      {!compacto && botaoMenu}

      <div className="main">
        <header className="topbar">
          {compacto && botaoMenu}
          <div className="topbar__spacer" />
          {user.restauranteNome && (
            <p className="topbar__store" title={traduzir("Loja: {0}",{0:user.restauranteNome})}>
              <Icon name="store" size={16} />
              <span>{user.restauranteNome}</span>
            </p>
          )}
          {showBell && <AlertBell />}
          <Link to="/ajuda" className="btn btn--ghost btn--md btn--raised topbar__action" aria-label={traduzir("Ajuda")} title={traduzir("Ajuda")}>
            <Icon name="help" size={17} />
          </Link>
          <Configuracoes />
        </header>
        <main className="main__content">
          <div className="main__inner">
            {falhaCache && <div className="alertbanner" role="status">
              {" "}{traduzir("Não foi possível atualizar algumas informações. Os dados já carregados continuam disponíveis.")}{" "}
              <Button size="sm" variant="ghost" onClick={tentarNovamenteCache}>{" "}{traduzir("Tentar novamente")}{" "}</Button>
            </div>}
            {children}
          </div>
        </main>
      </div>
      <Confirm
        open={saida !== "fechada"}
        title={traduzir("Sair da conta")}
        message={traduzir("Deseja encerrar a sessão?")}
        confirmLabel={traduzir("Confirmar saída")}
        cancelLabel={traduzir("Cancelar")}
        loading={saida === "saindo"}
        onClose={() => {
          if (saida === "confirmando") setSaida("fechada");
        }}
        onConfirm={() => {
          if (saida !== "confirmando") return;
          setSaida("saindo");
          void logout();
        }}
      />
    </div>
  );
}
