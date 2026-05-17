import { useState, useEffect, createContext, useContext } from "react";

// ─── CONTEXTO GLOBAL ───
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

// ─── DADOS MOCK ───
const PLANOS = [
  { id: 1, nome: "Gratuito", preco_mensal: 0, preco_anual: 0, max_clientes: 5, max_usuarios: 1, recursos: { ia: false, automacoes: false, whatsapp: false, pdf: false, relatorios: false }, cor: "#64748b", icone: "🆓" },
  { id: 2, nome: "Premium", preco_mensal: 19.99, preco_anual: 191.88, max_clientes: null, max_usuarios: 5, recursos: { ia: true, automacoes: true, whatsapp: true, pdf: true, relatorios: true }, cor: "#f0b429", icone: "✦" },
  { id: 3, nome: "Agência", preco_mensal: 49.99, preco_anual: 479.88, max_clientes: null, max_usuarios: null, recursos: { ia: true, automacoes: true, whatsapp: true, pdf: true, relatorios: true }, cor: "#7c6ffb", icone: "🏢" },
];

const USUARIOS_MOCK = [
  { id: "u1", nome: "Ana Lima", email: "ana@studio.com", role: "admin", plano_id: 2, status: "ativo", criado_em: "2026-01-15", ultimo_acesso: "2026-05-16" },
  { id: "u2", nome: "Carlos Melo", email: "carlos@dev.com", role: "usuario", plano_id: 1, status: "ativo", criado_em: "2026-02-20", ultimo_acesso: "2026-05-15" },
  { id: "u3", nome: "Julia Rosa", email: "julia@agencia.com", role: "usuario", plano_id: 3, status: "ativo", criado_em: "2026-03-05", ultimo_acesso: "2026-05-14" },
  { id: "u4", nome: "Pedro Alves", email: "pedro@free.com", role: "usuario", plano_id: 1, status: "inadimplente", criado_em: "2026-04-10", ultimo_acesso: "2026-05-10" },
  { id: "u5", nome: "Mariana Costa", email: "mariana@mkt.com", role: "suporte", plano_id: 2, status: "ativo", criado_em: "2026-05-01", ultimo_acesso: "2026-05-16" },
];

const PAGAMENTOS_MOCK = [
  { id: "p1", usuario: "Ana Lima", plano: "Premium", valor: 19.99, forma: "cartao", status: "pago", data: "2026-05-01", gateway: "stripe" },
  { id: "p2", usuario: "Julia Rosa", plano: "Agência", valor: 49.99, forma: "pix", status: "pago", data: "2026-05-01", gateway: "mercadopago" },
  { id: "p3", usuario: "Pedro Alves", plano: "Premium", valor: 19.99, forma: "boleto", status: "vencido", data: "2026-04-01", gateway: "asaas" },
  { id: "p4", usuario: "Carlos Melo", plano: "Premium", valor: 19.99, forma: "pix", status: "pendente", data: "2026-05-10", gateway: "stripe" },
];

const LOGS_MOCK = [
  { id: 1, acao: "Login realizado", usuario: "Ana Lima", ip: "189.20.14.55", data: "2026-05-16 09:14" },
  { id: 2, acao: "Plano atualizado para Premium", usuario: "Carlos Melo", ip: "177.33.22.11", data: "2026-05-15 14:30" },
  { id: 3, acao: "Senha alterada", usuario: "Julia Rosa", ip: "200.10.5.88", data: "2026-05-14 11:22" },
  { id: 4, acao: "Cobrança vencida bloqueou acesso", usuario: "Pedro Alves", ip: "—", data: "2026-05-10 00:00" },
  { id: 5, acao: "Backup automático concluído", usuario: "Sistema", ip: "—", data: "2026-05-16 03:00" },
];

const fmt = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ─── UTILITÁRIOS ───
function useIsMobile() {
  const [m, setM] = useState(window.innerWidth < 768);
  useEffect(() => { const fn = () => setM(window.innerWidth < 768); window.addEventListener("resize", fn); return () => window.removeEventListener("resize", fn); }, []);
  return m;
}

function Badge({ color, label }) {
  const colors = { pago: "#22c55e", pendente: "#f59e0b", vencido: "#ef4444", ativo: "#22c55e", inadimplente: "#ef4444", cancelado: "#64748b", admin: "#7c6ffb", usuario: "#06b6d4", suporte: "#f0b429" };
  const c = colors[color] || "#64748b";
  return <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: `${c}22`, color: c, whiteSpace: "nowrap" }}>{label}</span>;
}

function Input({ label, ...p }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 6, fontWeight: 600 }}>{label}</label>}
      <input {...p} style={{ width: "100%", background: "#0f1117", border: "1px solid #1e2433", borderRadius: 8, padding: "12px 14px", color: "#e2e8f0", fontSize: 14, outline: "none", fontFamily: "inherit", ...p.style }} />
    </div>
  );
}

function Toggle({ active, onChange, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #1a1d27" }}>
      {label && <span style={{ fontSize: 13, color: "#94a3b8" }}>{label}</span>}
      <div onClick={() => onChange(!active)} style={{ width: 42, height: 24, borderRadius: 12, background: active ? "#7c6ffb" : "#1e2433", position: "relative", cursor: "pointer", transition: "background .2s", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: 4, left: active ? 22 : 4, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
      </div>
    </div>
  );
}

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 999, background: type === "error" ? "#ef4444" : "#22c55e", color: "#fff", padding: "13px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, boxShadow: "0 8px 32px rgba(0,0,0,0.4)", animation: "slideIn .3s ease", maxWidth: 320 }}>
      {msg}
    </div>
  );
}

// ════════════════════════════════════════════
//  AUTH — LOGIN / CADASTRO / RECUPERAÇÃO
// ════════════════════════════════════════════
function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login"); // login | cadastro | recuperar | verificar
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const isMobile = useIsMobile();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    setErro("");
    if (!form.email.includes("@")) return setErro("E-mail inválido.");
    if (mode === "login" && form.senha.length < 3) return setErro("Senha incorreta.");
    if (mode === "cadastro" && form.senha !== form.confirmar) return setErro("Senhas não coincidem.");
    if (mode === "recuperar") { setMode("verificar"); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (mode === "login" && form.email === "admin@gestao.com") onLogin("superadmin");
      else onLogin("usuario");
    }, 1200);
  };

  const titles = { login: "Entrar na conta", cadastro: "Criar conta grátis", recuperar: "Recuperar senha", verificar: "Verifique seu e-mail" };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0c12", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(124,111,251,0.1)", border: "1px solid rgba(124,111,251,0.2)", borderRadius: 14, padding: "10px 20px", marginBottom: 12 }}>
            <span style={{ fontSize: 22 }}>⚙️</span>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, color: "#7c6ffb" }}>Gestão De Clientes</span>
          </div>
          <p style={{ color: "#475569", fontSize: 13 }}>Plataforma SaaS para freelancers</p>
        </div>

        {/* Card */}
        <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 20, padding: isMobile ? "24px 20px" : "36px 32px" }}>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, marginBottom: 6 }}>{titles[mode]}</h2>

          {mode === "verificar" ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
              <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>Enviamos um link de recuperação para <strong style={{ color: "#e2e8f0" }}>{form.email}</strong>. Verifique sua caixa de entrada.</p>
              <button onClick={() => setMode("login")} style={{ fontSize: 14, color: "#7c6ffb", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>← Voltar ao login</button>
            </div>
          ) : (
            <>
              <p style={{ color: "#475569", fontSize: 13, marginBottom: 24 }}>
                {mode === "login" && <><span style={{ color: "#64748b" }}>Admin demo: </span><code style={{ color: "#7c6ffb", fontSize: 12 }}>admin@gestao.com</code></>}
                {mode === "cadastro" && "14 dias grátis. Sem cartão de crédito."}
                {mode === "recuperar" && "Enviaremos um link para redefinir sua senha."}
              </p>

              {erro && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#ef4444", marginBottom: 16 }}>⚠️ {erro}</div>}

              {mode === "cadastro" && <Input label="Nome completo" type="text" value={form.nome} placeholder="Seu nome" onChange={e => set("nome", e.target.value)} />}
              <Input label="E-mail" type="email" value={form.email} placeholder="seu@email.com" onChange={e => set("email", e.target.value)} />

              {mode !== "recuperar" && (
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 6, fontWeight: 600 }}>Senha</label>
                  <div style={{ position: "relative" }}>
                    <input type={showSenha ? "text" : "password"} value={form.senha} placeholder="••••••••" onChange={e => set("senha", e.target.value)}
                      style={{ width: "100%", background: "#0f1117", border: "1px solid #1e2433", borderRadius: 8, padding: "12px 44px 12px 14px", color: "#e2e8f0", fontSize: 14, outline: "none", fontFamily: "inherit" }} />
                    <button onClick={() => setShowSenha(s => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#475569", fontSize: 16, cursor: "pointer" }}>{showSenha ? "🙈" : "👁️"}</button>
                  </div>
                </div>
              )}

              {mode === "cadastro" && <Input label="Confirmar senha" type="password" value={form.confirmar} placeholder="••••••••" onChange={e => set("confirmar", e.target.value)} />}

              {mode === "login" && (
                <div style={{ textAlign: "right", marginBottom: 20, marginTop: -6 }}>
                  <button onClick={() => setMode("recuperar")} style={{ fontSize: 12, color: "#7c6ffb", background: "none", border: "none", cursor: "pointer" }}>Esqueci minha senha</button>
                </div>
              )}

              <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: loading ? "#1e2433" : "linear-gradient(135deg,#7c6ffb,#6d5ce7)", color: loading ? "#475569" : "#fff", fontSize: 15, fontWeight: 700, cursor: loading ? "default" : "pointer", marginBottom: 20, transition: "all .2s" }}>
                {loading ? "Aguarde..." : mode === "login" ? "Entrar" : mode === "cadastro" ? "Criar conta grátis" : "Enviar link"}
              </button>

              {/* Divisor */}
              {mode === "login" && (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                    <div style={{ flex: 1, height: 1, background: "#1e2433" }} />
                    <span style={{ fontSize: 12, color: "#334155" }}>ou continue com</span>
                    <div style={{ flex: 1, height: 1, background: "#1e2433" }} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                    {[["🌐", "Google"], ["💼", "LinkedIn"]].map(([ic, n]) => (
                      <button key={n} style={{ padding: "10px", borderRadius: 10, border: "1px solid #1e2433", background: "transparent", color: "#94a3b8", fontSize: 13, cursor: "pointer" }}>{ic} {n}</button>
                    ))}
                  </div>
                </>
              )}

              <div style={{ textAlign: "center", fontSize: 13, color: "#475569" }}>
                {mode === "login" ? (<>Não tem conta? <button onClick={() => setMode("cadastro")} style={{ color: "#7c6ffb", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Criar grátis</button></>) : (<>Já tem conta? <button onClick={() => setMode("login")} style={{ color: "#7c6ffb", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Entrar</button></>)}
              </div>

              {mode === "cadastro" && <p style={{ textAlign: "center", fontSize: 11, color: "#334155", marginTop: 16 }}>Ao criar conta você concorda com os <span style={{ color: "#7c6ffb" }}>Termos de Uso</span> e a <span style={{ color: "#7c6ffb" }}>Política de Privacidade</span> (LGPD).</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════
//  PAINEL ADMIN
// ════════════════════════════════════════════
function AdminPanel({ onLogout }) {
  const isMobile = useIsMobile();
  const [tab, setTab] = useState("overview");
  const [toast, setToast] = useState(null);
  const [usuarios, setUsuarios] = useState(USUARIOS_MOCK);
  const [pagamentos] = useState(PAGAMENTOS_MOCK);
  const [planos, setPlanos] = useState(PLANOS);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const faturamento = pagamentos.filter(p => p.status === "pago").reduce((a, p) => a + p.valor, 0);
  const inadimplentes = usuarios.filter(u => u.status === "inadimplente").length;

  const navItems = [
    { id: "overview", label: "Visão Geral", icon: "⊞" },
    { id: "usuarios", label: "Usuários", icon: "👥" },
    { id: "planos", label: "Planos", icon: "💎" },
    { id: "pagamentos", label: "Pagamentos", icon: "💳" },
    { id: "seguranca", label: "Segurança", icon: "🔒" },
    { id: "configuracoes", label: "Configurações", icon: "⚙️" },
    { id: "logs", label: "Logs", icon: "📋" },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", minHeight: "100vh", background: "#0f1117", color: "#e2e8f0", display: "flex" }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Sidebar Admin */}
      {!isMobile && (
        <aside style={{ width: 230, background: "#13161f", borderRight: "1px solid #1e2433", padding: "20px 14px", display: "flex", flexDirection: "column", position: "fixed", height: "100vh", zIndex: 50 }}>
          <div style={{ padding: "0 6px 24px" }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 800, color: "#7c6ffb" }}>Gestão De Clientes</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <div style={{ background: "#ef4444", borderRadius: 4, padding: "2px 7px", fontSize: 9, fontWeight: 800, color: "#fff" }}>ADMIN</div>
            </div>
          </div>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 10, border: "none", marginBottom: 2, background: tab === item.id ? "rgba(124,111,251,0.15)" : "transparent", color: tab === item.id ? "#7c6ffb" : "#64748b", fontSize: 13, fontWeight: tab === item.id ? 600 : 400, textAlign: "left", width: "100%", transition: "all .15s", cursor: "pointer" }}>
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
          <div style={{ marginTop: "auto", borderTop: "1px solid #1e2433", paddingTop: 14 }}>
            <div style={{ fontSize: 12, color: "#475569", marginBottom: 8, padding: "0 6px" }}>Super Admin</div>
            <button onClick={onLogout} style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#ef4444", fontSize: 13, cursor: "pointer", textAlign: "left" }}>🚪 Sair</button>
          </div>
        </aside>
      )}

      <main style={{ marginLeft: isMobile ? 0 : 230, flex: 1, padding: isMobile ? "16px 14px 90px" : "28px 32px", maxWidth: isMobile ? "100%" : "calc(100vw - 230px)" }}>

        {/* Mobile header */}
        {isMobile && (
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15, color: "#7c6ffb" }}>Admin</div>
            <button onClick={onLogout} style={{ background: "none", border: "none", color: "#ef4444", fontSize: 13, cursor: "pointer" }}>Sair</button>
          </div>
        )}

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Painel Administrativo</h1>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 22 }}>Controle central do SaaS</p>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
              {[
                { label: "Total Usuários", value: usuarios.length, icon: "👥", color: "#7c6ffb" },
                { label: "Faturamento Mês", value: fmt(faturamento), icon: "💰", color: "#22c55e" },
                { label: "Inadimplentes", value: inadimplentes, icon: "⚠️", color: "#ef4444" },
                { label: "Planos Ativos", value: usuarios.filter(u => u.plano_id > 1).length, icon: "💎", color: "#f0b429" },
              ].map((s, i) => (
                <div key={i} style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "16px" }}>
                  <div style={{ fontSize: 18, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 11, color: "#64748b", marginBottom: 3 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Usuários recentes */}
            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, overflow: "hidden", marginBottom: 16 }}>
              <div style={{ padding: "14px 18px", borderBottom: "1px solid #1e2433", fontWeight: 600, fontSize: 14 }}>Usuários Recentes</div>
              {usuarios.slice(0, 4).map((u, i) => {
                const plano = PLANOS.find(p => p.id === u.plano_id);
                return (
                  <div key={u.id} style={{ display: "flex", alignItems: "center", padding: "11px 18px", borderBottom: i < 3 ? "1px solid #1a1d27" : "none", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(124,111,251,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#7c6ffb", fontSize: 13, flexShrink: 0 }}>{u.nome[0]}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{u.nome}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{u.email}</div>
                    </div>
                    <Badge color={u.role} label={u.role} />
                    <span style={{ fontSize: 11, color: plano?.cor, fontWeight: 700 }}>{plano?.icone} {plano?.nome}</span>
                    <Badge color={u.status} label={u.status} />
                  </div>
                );
              })}
            </div>

            {/* Últimos pagamentos */}
            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, overflow: "hidden" }}>
              <div style={{ padding: "14px 18px", borderBottom: "1px solid #1e2433", fontWeight: 600, fontSize: 14 }}>Últimos Pagamentos</div>
              {pagamentos.map((p, i) => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", padding: "11px 18px", borderBottom: i < pagamentos.length - 1 ? "1px solid #1a1d27" : "none", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{p.usuario}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{p.plano} · {p.forma} · {p.gateway}</div>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{fmt(p.valor)}</span>
                  <Badge color={p.status} label={p.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── USUÁRIOS ── */}
        {tab === "usuarios" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div><h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 2 }}>Usuários</h1><p style={{ color: "#64748b", fontSize: 13 }}>{usuarios.length} cadastrados</p></div>
              <button onClick={() => showToast("Usuário convidado por e-mail!")} style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>+ Convidar</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {usuarios.map((u, i) => {
                const plano = PLANOS.find(p => p.id === u.plano_id);
                return (
                  <div key={u.id} style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "16px 18px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(124,111,251,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#7c6ffb", fontSize: 15, flexShrink: 0 }}>{u.nome[0]}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{u.nome}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{u.email} · Último acesso: {u.ultimo_acesso}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <Badge color={u.role} label={u.role} />
                      <span style={{ fontSize: 11, color: plano?.cor, fontWeight: 700 }}>{plano?.icone} {plano?.nome}</span>
                      <Badge color={u.status} label={u.status} />
                      {u.status === "inadimplente" && (
                        <button onClick={() => { setUsuarios(us => us.map(x => x.id === u.id ? { ...x, status: "ativo" } : x)); showToast("Acesso reativado!"); }} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 8, border: "none", background: "rgba(34,197,94,0.15)", color: "#22c55e", cursor: "pointer" }}>Reativar</button>
                      )}
                      <button onClick={() => { setUsuarios(us => us.filter(x => x.id !== u.id)); showToast("Usuário removido", "error"); }} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 8, border: "none", background: "rgba(239,68,68,0.1)", color: "#ef4444", cursor: "pointer" }}>Remover</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── PLANOS ── */}
        {tab === "planos" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div><h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 2 }}>Planos</h1><p style={{ color: "#64748b", fontSize: 13 }}>Gerencie e edite os planos</p></div>
              <button onClick={() => showToast("Novo plano criado!")} style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>+ Novo Plano</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: 14 }}>
              {planos.map(p => (
                <div key={p.id} style={{ background: "#13161f", border: `1px solid ${p.cor}44`, borderRadius: 16, padding: "22px", position: "relative" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: p.cor }}>{p.icone} {p.nome}</div>
                    <span style={{ fontSize: 11, background: `${p.cor}22`, color: p.cor, padding: "3px 10px", borderRadius: 20, fontWeight: 700 }}>{usuarios.filter(u => u.plano_id === p.id).length} usuários</span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: p.cor, marginBottom: 4 }}>{p.preco_mensal === 0 ? "Grátis" : fmt(p.preco_mensal)}<span style={{ fontSize: 12, color: "#64748b", fontWeight: 400 }}>{p.preco_mensal > 0 ? "/mês" : ""}</span></div>
                  {p.preco_anual > 0 && <div style={{ fontSize: 12, color: "#22c55e", marginBottom: 14 }}>ou {fmt(p.preco_anual)}/ano — Economize 20%</div>}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}>
                    {[
                      ["Clientes", p.max_clientes === null ? "Ilimitados" : p.max_clientes],
                      ["Usuários equipe", p.max_usuarios === null ? "Ilimitados" : p.max_usuarios],
                      ["IA integrada", p.recursos.ia ? "✅" : "❌"],
                      ["Automações", p.recursos.automacoes ? "✅" : "❌"],
                      ["WhatsApp auto", p.recursos.whatsapp ? "✅" : "❌"],
                    ].map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                        <span style={{ color: "#64748b" }}>{k}</span>
                        <span style={{ fontWeight: 600 }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => showToast(`Plano ${p.nome} editado!`)} style={{ flex: 1, padding: "9px", borderRadius: 8, border: `1px solid ${p.cor}44`, background: "transparent", color: p.cor, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Editar</button>
                    {p.id > 1 && <button onClick={() => showToast("Plano desativado!", "error")} style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#64748b", fontSize: 13, cursor: "pointer" }}>Desativar</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PAGAMENTOS ── */}
        {tab === "pagamentos" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Pagamentos</h1>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 18 }}>Faturamento, status e gateways</p>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
              {[
                { label: "Recebido no mês", value: fmt(faturamento), color: "#22c55e", icon: "💰" },
                { label: "Pendente", value: fmt(pagamentos.filter(p => p.status === "pendente").reduce((a, p) => a + p.valor, 0)), color: "#f59e0b", icon: "⏳" },
                { label: "Inadimplência", value: fmt(pagamentos.filter(p => p.status === "vencido").reduce((a, p) => a + p.valor, 0)), color: "#ef4444", icon: "⚠️" },
              ].map((s, i) => (
                <div key={i} style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "16px" }}>
                  <div style={{ fontSize: 18, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontSize: 11, color: "#64748b", marginBottom: 3 }}>{s.label}</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, overflow: "hidden" }}>
              {pagamentos.map((p, i) => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", padding: "13px 18px", borderBottom: i < pagamentos.length - 1 ? "1px solid #1a1d27" : "none", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{p.usuario}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{p.plano} · {p.data} · via {p.gateway}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, background: "#1e2433", color: "#94a3b8", padding: "3px 8px", borderRadius: 6, fontWeight: 600 }}>{p.forma}</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{fmt(p.valor)}</span>
                    <Badge color={p.status} label={p.status} />
                    {p.status === "vencido" && <button onClick={() => showToast("Lembrete enviado ao cliente!")} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 8, border: "none", background: "rgba(245,158,11,0.15)", color: "#f59e0b", cursor: "pointer" }}>Cobrar</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SEGURANÇA ── */}
        {tab === "seguranca" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Segurança</h1>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 20 }}>Proteção, permissões e conformidade LGPD</p>

            {/* Permissões */}
            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px", marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>🔑 Sistema de Permissões</div>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)", gap: 12 }}>
                {[
                  { role: "superadmin", color: "#ef4444", acessos: ["Tudo — controle total do SaaS", "Gerenciar planos e preços", "Ver todos os dados", "Config. de gateways"] },
                  { role: "admin", color: "#7c6ffb", acessos: ["Painel da empresa", "Gerenciar equipe", "Ver métricas e relatórios", "Config. de automações"] },
                  { role: "usuario", color: "#06b6d4", acessos: ["Gerenciar clientes", "Criar cobranças e propostas", "Ver seus projetos", "Usar IA (Premium)"] },
                  { role: "suporte", color: "#f0b429", acessos: ["Visualizar usuários", "Responder mensagens", "Ver logs", "Sem acesso a pagamentos"] },
                ].map(r => (
                  <div key={r.role} style={{ background: "#0f1117", border: `1px solid ${r.color}33`, borderRadius: 12, padding: "14px" }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: r.color, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>{r.role}</div>
                    {r.acessos.map((a, i) => <div key={i} style={{ fontSize: 12, color: "#64748b", marginBottom: 5, display: "flex", gap: 6 }}><span style={{ color: r.color }}>✓</span>{a}</div>)}
                  </div>
                ))}
              </div>
            </div>

            {/* Boas práticas */}
            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px", marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>🛡️ Status de Segurança</div>
              {[
                { label: "HTTPS / SSL ativo", status: true },
                { label: "Senhas com bcrypt hash", status: true },
                { label: "Proteção contra brute force", status: true },
                { label: "Rate limiting nas APIs", status: true },
                { label: "Backup automático diário", status: true },
                { label: "Logs de auditoria", status: true },
                { label: "LGPD — Política de privacidade", status: true },
                { label: "2FA (autenticação de 2 fatores)", status: false },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #1a1d27" }}>
                  <span style={{ fontSize: 13, color: "#94a3b8" }}>{s.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: s.status ? "#22c55e" : "#ef4444" }}>{s.status ? "✅ Ativo" : "❌ Pendente"}</span>
                </div>
              ))}
            </div>

            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px" }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>📋 Últimos Logs de Acesso</div>
              {LOGS_MOCK.map((l, i) => (
                <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < LOGS_MOCK.length - 1 ? "1px solid #1a1d27" : "none", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.acao}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{l.usuario} · IP: {l.ip}</div>
                  </div>
                  <span style={{ fontSize: 11, color: "#334155" }}>{l.data}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CONFIGURAÇÕES ── */}
        {tab === "configuracoes" && <ConfiguracoesPage showToast={showToast} />}

        {/* ── LOGS ── */}
        {tab === "logs" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Logs do Sistema</h1>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 18 }}>Auditoria completa de ações</p>
            <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, overflow: "hidden" }}>
              {LOGS_MOCK.map((l, i) => (
                <div key={l.id} style={{ display: "flex", alignItems: "center", padding: "13px 18px", borderBottom: i < LOGS_MOCK.length - 1 ? "1px solid #1a1d27" : "none", gap: 14, flexWrap: "wrap" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: l.usuario === "Sistema" ? "#7c6ffb" : "#22c55e", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.acao}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{l.usuario} · IP: {l.ip}</div>
                  </div>
                  <span style={{ fontSize: 11, color: "#334155", fontFamily: "monospace" }}>{l.data}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Mobile bottom nav */}
      {isMobile && (
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#13161f", borderTop: "1px solid #1e2433", display: "flex", justifyContent: "space-around", padding: "10px 0 18px", zIndex: 50 }}>
          {navItems.slice(0, 5).map(item => (
            <button key={item.id} onClick={() => setTab(item.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, border: "none", background: "transparent", color: tab === item.id ? "#7c6ffb" : "#475569", fontSize: 10, fontWeight: tab === item.id ? 700 : 400, padding: "4px 8px", cursor: "pointer" }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

// ── CONFIGURAÇÕES ──
function ConfiguracoesPage({ showToast }) {
  const [gateways, setGateways] = useState({ stripe: true, mercadopago: true, asaas: false, pagbank: false, paypal: false });
  const [formas, setFormas] = useState({ pix: true, cartao: true, boleto: true });
  const [config, setConfig] = useState({ trial_dias: 14, bloqueio_inadimplencia: true, email_vencimento: true, backup_automatico: true, manutencao: false });
  const [infra, setInfra] = useState({ cloud: "aws", docker: true, cdn: true });

  const setG = (k, v) => setGateways(g => ({ ...g, [k]: v }));
  const setF = (k, v) => setFormas(f => ({ ...f, [k]: v }));
  const setC = (k, v) => setConfig(c => ({ ...c, [k]: v }));

  return (
    <div>
      <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Configurações</h1>
      <p style={{ color: "#64748b", fontSize: 13, marginBottom: 20 }}>Gateways, formas de pagamento, sistema e infraestrutura</p>

      {/* Gateways */}
      <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px", marginBottom: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>💳 Gateways de Pagamento</div>
        <p style={{ fontSize: 12, color: "#475569", marginBottom: 16 }}>Ative ou desative os gateways disponíveis no checkout</p>
        {[
          { key: "stripe", label: "Stripe", desc: "Cartão internacional, recorrência" },
          { key: "mercadopago", label: "Mercado Pago", desc: "Pix, boleto, cartão — Brasil" },
          { key: "asaas", label: "Asaas", desc: "Boleto, Pix, cobrança automática" },
          { key: "pagbank", label: "PagBank", desc: "Cartão, Pix, link de pagamento" },
          { key: "paypal", label: "PayPal", desc: "Pagamentos internacionais" },
        ].map(g => (
          <div key={g.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #1a1d27" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{g.label}</div>
              <div style={{ fontSize: 11, color: "#475569" }}>{g.desc}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {gateways[g.key] && <button onClick={() => showToast(`Configurando ${g.label}...`)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#7c6ffb", cursor: "pointer" }}>Config.</button>}
              <div onClick={() => { setG(g.key, !gateways[g.key]); showToast(`${g.label} ${!gateways[g.key] ? "ativado" : "desativado"}!`); }} style={{ width: 42, height: 24, borderRadius: 12, background: gateways[g.key] ? "#7c6ffb" : "#1e2433", position: "relative", cursor: "pointer", transition: "background .2s" }}>
                <div style={{ position: "absolute", top: 4, left: gateways[g.key] ? 22 : 4, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Formas de pagamento */}
      <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px", marginBottom: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>💰 Formas de Pagamento</div>
        <p style={{ fontSize: 12, color: "#475569", marginBottom: 16 }}>Defina quais formas estarão disponíveis no checkout</p>
        {[
          { key: "pix", label: "Pix", desc: "Aprovação instantânea", icon: "⚡" },
          { key: "cartao", label: "Cartão de Crédito", desc: "Parcelamento em até 12x", icon: "💳" },
          { key: "boleto", label: "Boleto Bancário", desc: "Vencimento em 3 dias úteis", icon: "📄" },
        ].map(f => (
          <Toggle key={f.key} active={formas[f.key]} onChange={v => { setF(f.key, v); showToast(`${f.label} ${v ? "ativado" : "desativado"}!`); }} label={<span><strong>{f.icon} {f.label}</strong><span style={{ color: "#475569", marginLeft: 8, fontSize: 11 }}>{f.desc}</span></span>} />
        ))}
      </div>

      {/* Sistema */}
      <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px", marginBottom: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>⚙️ Sistema</div>
        <Toggle active={config.bloqueio_inadimplencia} onChange={v => { setC("bloqueio_inadimplencia", v); showToast(`Bloqueio por inadimplência ${v ? "ativado" : "desativado"}!`); }} label="Bloquear acesso por inadimplência" />
        <Toggle active={config.email_vencimento} onChange={v => setC("email_vencimento", v)} label="E-mail automático de vencimento" />
        <Toggle active={config.backup_automatico} onChange={v => setC("backup_automatico", v)} label="Backup automático diário (nuvem)" />
        <Toggle active={config.manutencao} onChange={v => { setC("manutencao", v); showToast(v ? "⚠️ Modo manutenção ATIVO" : "Sistema online!", v ? "error" : "success"); }} label="Modo manutenção" />
        <div style={{ paddingTop: 14, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>Dias de trial gratuito</span>
          <input type="number" value={config.trial_dias} onChange={e => setC("trial_dias", e.target.value)} style={{ width: 60, background: "#0f1117", border: "1px solid #1e2433", borderRadius: 8, padding: "6px 10px", color: "#e2e8f0", fontSize: 13, outline: "none", textAlign: "center" }} />
          <span style={{ fontSize: 12, color: "#475569" }}>dias</span>
        </div>
      </div>

      {/* Infraestrutura */}
      <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "20px" }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>🌐 Infraestrutura & Escalabilidade</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
          {[
            { label: "Cloud Provider", options: ["aws", "gcp", "azure", "vercel"], value: infra.cloud, key: "cloud", icon: "☁️" },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 6, fontWeight: 600 }}>{f.icon} {f.label}</label>
              <select value={f.value} onChange={e => setInfra(i => ({ ...i, [f.key]: e.target.value }))} style={{ width: "100%", background: "#0f1117", border: "1px solid #1e2433", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, outline: "none", appearance: "none" }}>
                {f.options.map(o => <option key={o} value={o}>{o.toUpperCase()}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14 }}>
          <Toggle active={infra.docker} onChange={v => setInfra(i => ({ ...i, docker: v }))} label="🐳 Docker / Containerização" />
          <Toggle active={infra.cdn} onChange={v => setInfra(i => ({ ...i, cdn: v }))} label="🌍 CDN global (CloudFlare)" />
        </div>
        <div style={{ marginTop: 16, padding: "12px 14px", background: "#0f1117", borderRadius: 10, border: "1px solid #1e2433" }}>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 8, fontWeight: 600 }}>Stack recomendado para escalar</div>
          {["PostgreSQL + Redis", "Node.js / Next.js", "Docker + Kubernetes", "AWS / GCP + CloudFlare CDN", "Stripe + Mercado Pago"].map((s, i) => (
            <div key={i} style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}><span style={{ color: "#7c6ffb" }}>→</span> {s}</div>
          ))}
        </div>
        <button onClick={() => showToast("Configurações salvas com sucesso!")} style={{ marginTop: 16, width: "100%", padding: "13px", borderRadius: 12, border: "none", background: "#7c6ffb", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          Salvar todas as configurações
        </button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════
//  ROOT APP
// ════════════════════════════════════════════
export default function App() {
  const [screen, setScreen] = useState("auth"); // auth | admin | usuario

  useEffect(() => {
    document.body.style.cssText = "margin:0;padding:0;background:#0a0c12;";
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        button { cursor: pointer; font-family: inherit; } input,select { font-family: inherit; }
        @keyframes slideIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      `}</style>

      {screen === "auth" && (
        <AuthPage onLogin={(role) => setScreen(role === "superadmin" ? "admin" : "admin")} />
      )}
      {screen === "admin" && (
        <AdminPanel onLogout={() => setScreen("auth")} />
      )}
    </>
  );
}
