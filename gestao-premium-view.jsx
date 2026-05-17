import { useState, useEffect } from "react";

// ─── DATA ───
const CLIENTS = [
  { id: 1, name: "Empresa Alpha", email: "contato@alpha.com", phone: "(11) 99999-1111", status: "ativo", project: "Site institucional", progress: 75 },
  { id: 2, name: "Studio Beta", email: "oi@beta.com.br", phone: "(21) 98888-2222", status: "ativo", project: "Identidade visual", progress: 100 },
  { id: 3, name: "Loja Gama", email: "admin@gama.com", phone: "(31) 97777-3333", status: "ativo", project: "E-commerce", progress: 40 },
  { id: 4, name: "Tech Delta", email: "ceo@delta.io", phone: "(41) 96666-4444", status: "ativo", project: "App mobile", progress: 20 },
];

const CHARGES = [
  { id: 1, clientId: 1, desc: "Desenvolvimento de site", value: 3500, due: "2026-05-20", status: "pendente", auto: true },
  { id: 2, clientId: 2, desc: "Identidade visual", value: 1800, due: "2026-05-10", status: "pago", auto: true },
  { id: 3, clientId: 1, desc: "Manutenção mensal", value: 600, due: "2026-05-30", status: "pendente", auto: true },
  { id: 4, clientId: 3, desc: "Logo e papelaria", value: 950, due: "2026-04-30", status: "vencido", auto: false },
  { id: 5, clientId: 4, desc: "App mobile — parcela 1", value: 2500, due: "2026-06-01", status: "pendente", auto: true },
];

const EVENTS = [
  { id: 1, title: "Reunião Alpha — revisão do site", date: "2026-05-17", time: "10:00", type: "meeting", client: "Empresa Alpha" },
  { id: 2, title: "Entrega Identidade Visual", date: "2026-05-18", time: "18:00", type: "deadline", client: "Studio Beta" },
  { id: 3, title: "Call de kickoff — App", date: "2026-05-20", time: "14:00", type: "meeting", client: "Tech Delta" },
  { id: 4, title: "Prazo E-commerce fase 1", date: "2026-05-25", time: "23:59", type: "deadline", client: "Loja Gama" },
  { id: 5, title: "Follow-up proposta Gama", date: "2026-05-22", time: "09:00", type: "task", client: "Loja Gama" },
];

const MESSAGES = [
  { id: 1, client: "Empresa Alpha", msg: "Olá! O site está incrível, quando fica pronto?", time: "09:14", read: false, channel: "whatsapp" },
  { id: 2, client: "Tech Delta", msg: "Preciso de um orçamento para mais uma tela.", time: "08:30", read: false, channel: "email" },
  { id: 3, client: "Studio Beta", msg: "Perfeito! Podem enviar a nota fiscal?", time: "ontem", read: true, channel: "whatsapp" },
  { id: 4, client: "Loja Gama", msg: "Quando começa a próxima fase?", time: "ontem", read: true, channel: "email" },
];

const FILES = [
  { id: 1, clientId: 1, name: "Briefing_Alpha.pdf", size: "1.2 MB", date: "12/05/2026", type: "pdf" },
  { id: 2, clientId: 1, name: "Logo_final_v3.png", size: "540 KB", date: "14/05/2026", type: "img" },
  { id: 3, clientId: 2, name: "Contrato_Beta.pdf", size: "890 KB", date: "08/05/2026", type: "pdf" },
  { id: 4, clientId: 3, name: "Referências_Gama.zip", size: "4.1 MB", date: "10/05/2026", type: "zip" },
];

const METRICS = [
  { label: "Faturamento Mai", value: "R$9.350", change: "+18%", up: true },
  { label: "Recebido", value: "R$1.800", change: "19%", up: false },
  { label: "A Receber", value: "R$6.600", change: "", up: true },
  { label: "Inadimplência", value: "R$950", change: "-12%", up: true },
  { label: "Clientes Ativos", value: "4", change: "+1", up: true },
  { label: "Projetos em andamento", value: "3", change: "", up: true },
];

const TEAM = [
  { id: 1, name: "Você (Admin)", role: "Proprietário", avatar: "V", color: "#7c6ffb", online: true },
  { id: 2, name: "Ana Lima", role: "Designer", avatar: "A", color: "#f0b429", online: true },
  { id: 3, name: "Carlos Melo", role: "Dev Front", avatar: "C", color: "#22c55e", online: false },
];

const AUTOMATIONS = [
  { id: 1, name: "Lembrete de vencimento", desc: "Envia WhatsApp 3 dias antes do vencimento", active: true, icon: "💬" },
  { id: 2, name: "Cobrança no vencimento", desc: "Envia link de pagamento automático no dia", active: true, icon: "💳" },
  { id: 3, name: "Follow-up pós-entrega", desc: "Pergunta satisfação 2 dias após entrega", active: true, icon: "⭐" },
  { id: 4, name: "Boas-vindas ao novo cliente", desc: "Mensagem automática ao cadastrar cliente", active: false, icon: "👋" },
];

// ─── HELPERS ───
const fmt = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const SC = { pago: "#22c55e", pendente: "#f59e0b", vencido: "#ef4444", ativo: "#22c55e", inativo: "#64748b", meeting: "#7c6ffb", deadline: "#ef4444", task: "#f59e0b" };
const SL = { pago: "Pago", pendente: "Pendente", vencido: "Vencido", meeting: "Reunião", deadline: "Prazo", task: "Tarefa" };

function useIsMobile() {
  const [m, setM] = useState(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const fn = () => setM(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return m;
}

function Badge({ status, small }) {
  return <span style={{ fontSize: small ? 10 : 11, fontWeight: 700, padding: small ? "2px 8px" : "3px 10px", borderRadius: 20, background: `${SC[status]}22`, color: SC[status], whiteSpace: "nowrap" }}>{SL[status] || status}</span>;
}

function Card({ children, style = {}, onClick }) {
  return <div onClick={onClick} style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, ...style }}>{children}</div>;
}

function Toggle({ active, onChange }) {
  return (
    <div onClick={() => onChange(!active)} style={{ width: 40, height: 22, borderRadius: 11, background: active ? "#7c6ffb" : "#1e2433", position: "relative", cursor: "pointer", transition: "background .2s", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: 3, left: active ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
    </div>
  );
}

// ─── AI MODAL ───
function AIModal({ onClose, isMobile }) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [activeType, setActiveType] = useState("proposta");

  const suggestions = {
    proposta: ["Criar proposta para desenvolvimento de site", "Orçamento para identidade visual completa", "Proposta de manutenção mensal"],
    mensagem: ["Lembrar cliente sobre vencimento amanhã", "Agradecer pagamento recebido", "Informar atraso na entrega"],
    tarefa: ["Organizar tarefas da semana", "Priorizar projetos por prazo", "Listar pendências por cliente"],
  };

  const callAI = async (text) => {
    if (!text.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const systemPrompts = {
        proposta: "Você é um assistente especialista em criar propostas comerciais profissionais para freelancers brasileiros. Crie propostas claras, objetivas e persuasivas em português do Brasil. Inclua: introdução, escopo do serviço, prazo, valor e condições de pagamento. Seja direto e profissional.",
        mensagem: "Você é um assistente de comunicação para freelancers brasileiros. Crie mensagens profissionais e cordiais para WhatsApp ou e-mail. Seja educado, claro e objetivo. Adapte o tom ao contexto pedido.",
        tarefa: "Você é um assistente de produtividade para freelancers brasileiros. Ajude a organizar, priorizar e estruturar tarefas de forma clara e prática. Use listas e seja objetivo.",
      };
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompts[activeType],
          messages: [{ role: "user", content: text }],
        }),
      });
      const data = await res.json();
      const txt = data.content?.map(i => i.text || "").join("") || "Erro ao gerar resposta.";
      setResult(txt);
    } catch (e) {
      setResult("Erro ao conectar com a IA. Tente novamente.");
    }
    setLoading(false);
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", animation: "fadeIn .2s ease" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: isMobile ? "20px 20px 0 0" : 20, padding: "24px 20px", width: "100%", maxWidth: 560, maxHeight: isMobile ? "90vh" : "80vh", display: "flex", flexDirection: "column", animation: isMobile ? "slideUp .3s ease" : "slideIn .3s ease", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ background: "linear-gradient(135deg,#7c6ffb,#a855f7)", borderRadius: 10, padding: "6px 10px", fontSize: 16 }}>✨</div>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16 }}>IA Integrada</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>Powered by Claude AI</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.07)", border: "none", color: "#94a3b8", borderRadius: 8, padding: "6px 12px", fontSize: 13, cursor: "pointer" }}>✕</button>
        </div>

        {/* Type selector */}
        <div style={{ display: "flex", background: "#0f1117", borderRadius: 10, padding: 4, marginBottom: 16, gap: 4 }}>
          {[["proposta", "📄 Proposta"], ["mensagem", "💬 Mensagem"], ["tarefa", "✅ Tarefas"]].map(([k, l]) => (
            <button key={k} onClick={() => { setActiveType(k); setResult(""); setPrompt(""); }} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "none", background: activeType === k ? "#7c6ffb" : "transparent", color: activeType === k ? "#fff" : "#64748b", fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all .2s" }}>{l}</button>
          ))}
        </div>

        {/* Suggestions */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {suggestions[activeType].map((s, i) => (
            <button key={i} onClick={() => { setPrompt(s); }} style={{ fontSize: 11, padding: "5px 10px", borderRadius: 20, border: "1px solid #1e2433", background: "transparent", color: "#94a3b8", cursor: "pointer" }}>{s}</button>
          ))}
        </div>

        {/* Input */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => e.key === "Enter" && callAI(prompt)} placeholder={`Descreva o que a IA deve ${activeType === "proposta" ? "criar" : activeType === "mensagem" ? "redigir" : "organizar"}...`} style={{ flex: 1, background: "#0f1117", border: "1px solid #1e2433", borderRadius: 10, padding: "11px 14px", color: "#e2e8f0", fontSize: 14, outline: "none", fontFamily: "inherit" }} />
          <button onClick={() => callAI(prompt)} disabled={loading || !prompt.trim()} style={{ background: loading ? "#1e2433" : "linear-gradient(135deg,#7c6ffb,#a855f7)", color: loading ? "#475569" : "#fff", border: "none", borderRadius: 10, padding: "11px 16px", fontSize: 18, cursor: loading ? "default" : "pointer", transition: "all .2s" }}>
            {loading ? "⏳" : "→"}
          </button>
        </div>

        {/* Result */}
        <div style={{ flex: 1, overflowY: "auto", minHeight: 120 }}>
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#64748b", fontSize: 13, padding: "16px 0" }}>
              <div style={{ width: 16, height: 16, border: "2px solid #7c6ffb", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              Gerando com IA...
            </div>
          )}
          {result && (
            <div style={{ background: "#0f1117", border: "1px solid #1e2433", borderRadius: 12, padding: "16px", fontSize: 13, color: "#94a3b8", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
              {result}
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <button onClick={() => navigator.clipboard?.writeText(result)} style={{ fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#7c6ffb", cursor: "pointer" }}>📋 Copiar</button>
                <button onClick={() => setResult("")} style={{ fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#64748b", cursor: "pointer" }}>🔄 Nova</button>
              </div>
            </div>
          )}
          {!loading && !result && (
            <div style={{ textAlign: "center", color: "#2d3448", padding: "32px 0", fontSize: 32 }}>✨</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN ───
export default function App() {
  const isMobile = useIsMobile();
  const [tab, setTab] = useState("dashboard");
  const [showAI, setShowAI] = useState(false);
  const [automations, setAutomations] = useState(AUTOMATIONS);
  const [toast, setToast] = useState(null);
  const [charges, setCharges] = useState(CHARGES);
  const [messages, setMessages] = useState(MESSAGES);
  const [aiInput, setAiInput] = useState("");

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const markPaid = (id) => { setCharges(ch => ch.map(c => c.id === id ? { ...c, status: "pago" } : c)); showToast("Cobrança marcada como paga ✓"); };
  const markRead = (id) => setMessages(ms => ms.map(m => m.id === id ? { ...m, read: true } : m));

  const totalReceber = charges.filter(c => c.status === "pendente").reduce((a, c) => a + c.value, 0);
  const totalRecebido = charges.filter(c => c.status === "pago").reduce((a, c) => a + c.value, 0);
  const unreadCount = messages.filter(m => !m.read).length;

  const navItems = [
    { id: "dashboard", label: "Início", icon: "⊞" },
    { id: "clientes", label: "Clientes", icon: "👤" },
    { id: "cobranças", label: "Cobranças", icon: "💳" },
    { id: "agenda", label: "Agenda", icon: "📅" },
    { id: "mensagens", label: "Mensagens", icon: "💬", badge: unreadCount },
    { id: "arquivos", label: "Arquivos", icon: "📁" },
    { id: "metricas", label: "Métricas", icon: "📊" },
    { id: "automacoes", label: "Automações", icon: "🤖" },
    { id: "equipe", label: "Equipe", icon: "👥" },
  ];

  const mobileNav = [
    { id: "dashboard", label: "Início", icon: "⊞" },
    { id: "clientes", label: "Clientes", icon: "👤" },
    { id: "cobranças", label: "Cobranças", icon: "💳" },
    { id: "agenda", label: "Agenda", icon: "📅" },
    { id: "metricas", label: "Mais", icon: "⋯" },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", minHeight: "100vh", background: "#0f1117", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        button,input,select,textarea { font-family: inherit; } button { cursor: pointer; }
        @keyframes slideIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes toastIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        .ci { animation: slideIn .3s ease both; }
        .rh:hover { background: rgba(255,255,255,0.04) !important; }
        .gb:hover { background: rgba(255,255,255,0.08) !important; }
        .nav-btn:hover { background: rgba(255,255,255,0.05) !important; }
        .feat-hover:hover { border-color: rgba(124,111,251,0.4) !important; transform: translateY(-1px); }
      `}</style>

      {showAI && <AIModal onClose={() => setShowAI(false)} isMobile={isMobile} />}

      <div style={{ display: "flex", minHeight: "100vh" }}>

        {/* ── SIDEBAR ── */}
        {!isMobile && (
          <aside style={{ width: 220, background: "#13161f", borderRight: "1px solid #1e2433", padding: "20px 12px", display: "flex", flexDirection: "column", position: "fixed", height: "100vh", zIndex: 50, overflowY: "auto" }}>
            <div style={{ padding: "0 8px 20px" }}>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 800, color: "#7c6ffb", lineHeight: 1.2 }}>Gestão De Clientes</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                <div style={{ background: "linear-gradient(135deg,#f0b429,#ff8c42)", borderRadius: 4, padding: "2px 7px", fontSize: 10, fontWeight: 800, color: "#0f1117" }}>✦ PREMIUM</div>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
                <span style={{ fontSize: 10, color: "#22c55e" }}>Ativo</span>
              </div>
            </div>

            {navItems.map(item => (
              <button key={item.id} className="nav-btn" onClick={() => setTab(item.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 10, border: "none", marginBottom: 1, background: tab === item.id ? "rgba(124,111,251,0.15)" : "transparent", color: tab === item.id ? "#7c6ffb" : "#94a3b8", fontSize: 13, fontWeight: tab === item.id ? 600 : 400, textAlign: "left", width: "100%", transition: "all .15s", position: "relative" }}>
                <span style={{ fontSize: 15 }}>{item.icon}</span>
                {item.label}
                {item.badge > 0 && <span style={{ marginLeft: "auto", background: "#ef4444", color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: 700, padding: "1px 7px" }}>{item.badge}</span>}
              </button>
            ))}

            {/* AI button */}
            <div style={{ marginTop: 12, marginBottom: 8 }}>
              <button onClick={() => setShowAI(true)} style={{ width: "100%", background: "linear-gradient(135deg,rgba(124,111,251,0.15),rgba(168,85,247,0.1))", border: "1px solid rgba(124,111,251,0.3)", borderRadius: 12, padding: "12px", cursor: "pointer", textAlign: "left" }}>
                <div style={{ fontSize: 11, color: "#a855f7", fontWeight: 700, marginBottom: 4 }}>✨ IA Integrada</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>Gerar proposta, mensagem ou organizar tarefas</div>
              </button>
            </div>

            <div style={{ marginTop: "auto", padding: "12px 8px", borderTop: "1px solid #1e2433" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(124,111,251,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#7c6ffb" }}>V</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Você (Admin)</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>Proprietário</div>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* ── MAIN ── */}
        <main style={{ marginLeft: isMobile ? 0 : 220, flex: 1, padding: isMobile ? "16px 14px 100px" : "28px 32px", maxWidth: isMobile ? "100%" : "calc(100vw - 220px)", overflowX: "hidden" }}>

          {/* Mobile header */}
          {isMobile && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 800, color: "#7c6ffb" }}>Gestão De Clientes</div>
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                  <div style={{ background: "linear-gradient(135deg,#f0b429,#ff8c42)", borderRadius: 4, padding: "1px 6px", fontSize: 9, fontWeight: 800, color: "#0f1117" }}>✦ PREMIUM</div>
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e" }} />
                  <span style={{ fontSize: 10, color: "#22c55e" }}>Ativo</span>
                </div>
              </div>
              <button onClick={() => setShowAI(true)} style={{ background: "linear-gradient(135deg,#7c6ffb,#a855f7)", border: "none", borderRadius: 20, padding: "7px 14px", fontSize: 12, fontWeight: 700, color: "#fff", cursor: "pointer" }}>✨ IA</button>
            </div>
          )}

          {/* ══ DASHBOARD ══ */}
          {tab === "dashboard" && (
            <div>
              <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 4 }}>Bem-vindo de volta! 👋</h1>
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 20 }}>Sábado, 16 de Maio de 2026 • Tudo sob controle</p>

              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "A Receber", value: fmt(totalReceber), color: "#f59e0b", icon: "⏳", sub: "3 cobranças" },
                  { label: "Recebido", value: fmt(totalRecebido), color: "#22c55e", icon: "✅", sub: "este mês" },
                  { label: "Clientes Ativos", value: "4", color: "#7c6ffb", icon: "👥", sub: "2 com prazo próximo" },
                  { label: "Automações", value: "3 ativas", color: "#a855f7", icon: "🤖", sub: "rodando agora" },
                ].map((s, i) => (
                  <div key={i} className="ci" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: isMobile ? "14px 12px" : "16px 18px", animationDelay: `${i * .07}s` }}>
                    <div style={{ fontSize: 18, marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginBottom: 3, fontWeight: 500 }}>{s.label}</div>
                    <div style={{ fontSize: isMobile ? 14 : 17, fontWeight: 700, color: s.color, marginBottom: 2 }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16 }}>
                {/* Recent charges */}
                <Card className="ci" style={{ overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", borderBottom: "1px solid #1e2433", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>Cobranças Recentes</span>
                    <button onClick={() => setTab("cobranças")} style={{ fontSize: 12, color: "#7c6ffb", background: "none", border: "none" }}>Ver todas →</button>
                  </div>
                  {charges.slice(0, 4).map((ch, i) => (
                    <div key={ch.id} className="rh" style={{ display: "flex", alignItems: "center", padding: "11px 18px", borderBottom: i < 3 ? "1px solid #1a1d27" : "none", gap: 10, transition: "background .15s" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ch.desc}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                          <span style={{ fontSize: 11, color: "#64748b" }}>{CLIENTS.find(c => c.id === ch.clientId)?.name}</span>
                          {ch.auto && <span style={{ fontSize: 9, background: "rgba(124,111,251,0.15)", color: "#7c6ffb", padding: "1px 6px", borderRadius: 10, fontWeight: 700 }}>AUTO</span>}
                        </div>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{fmt(ch.value)}</span>
                      <Badge status={ch.status} small />
                    </div>
                  ))}
                </Card>

                {/* Upcoming events */}
                <Card style={{ overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", borderBottom: "1px solid #1e2433", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>Próximos Eventos</span>
                    <button onClick={() => setTab("agenda")} style={{ fontSize: 12, color: "#7c6ffb", background: "none", border: "none" }}>Ver agenda →</button>
                  </div>
                  {EVENTS.slice(0, 4).map((ev, i) => (
                    <div key={ev.id} className="rh" style={{ display: "flex", alignItems: "center", padding: "11px 18px", borderBottom: i < 3 ? "1px solid #1a1d27" : "none", gap: 12, transition: "background .15s" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: SC[ev.type], flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.title}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{new Date(ev.date + "T00:00:00").toLocaleDateString("pt-BR")} às {ev.time}</div>
                      </div>
                      <Badge status={ev.type} small />
                    </div>
                  ))}
                </Card>

                {/* Messages preview */}
                <Card style={{ overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", borderBottom: "1px solid #1e2433", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>Mensagens</span>
                      {unreadCount > 0 && <span style={{ background: "#ef4444", color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: 700, padding: "1px 7px" }}>{unreadCount}</span>}
                    </div>
                    <button onClick={() => setTab("mensagens")} style={{ fontSize: 12, color: "#7c6ffb", background: "none", border: "none" }}>Ver todas →</button>
                  </div>
                  {messages.slice(0, 3).map((m, i) => (
                    <div key={m.id} className="rh" onClick={() => markRead(m.id)} style={{ display: "flex", alignItems: "center", padding: "11px 18px", borderBottom: i < 2 ? "1px solid #1a1d27" : "none", gap: 12, transition: "background .15s", cursor: "pointer", background: !m.read ? "rgba(124,111,251,0.04)" : "transparent" }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(124,111,251,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#7c6ffb", flexShrink: 0 }}>{m.client[0]}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                          <span style={{ fontSize: 13, fontWeight: !m.read ? 700 : 500 }}>{m.client}</span>
                          <span style={{ fontSize: 10 }}>{m.channel === "whatsapp" ? "📱" : "📧"}</span>
                          {!m.read && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#7c6ffb" }} />}
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.msg}</div>
                      </div>
                      <span style={{ fontSize: 11, color: "#475569", flexShrink: 0 }}>{m.time}</span>
                    </div>
                  ))}
                </Card>

                {/* Projects progress */}
                <Card style={{ padding: "14px 18px" }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Projetos em Andamento</div>
                  {CLIENTS.filter(c => c.progress < 100).map((c, i) => (
                    <div key={c.id} style={{ marginBottom: i < 2 ? 16 : 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{c.project}</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>{c.name}</div>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 700, color: c.progress >= 75 ? "#22c55e" : c.progress >= 40 ? "#f59e0b" : "#ef4444" }}>{c.progress}%</span>
                      </div>
                      <div style={{ height: 6, background: "#1e2433", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${c.progress}%`, background: c.progress >= 75 ? "#22c55e" : c.progress >= 40 ? "#f59e0b" : "#7c6ffb", borderRadius: 3, transition: "width 1s ease" }} />
                      </div>
                    </div>
                  ))}
                </Card>
              </div>
            </div>
          )}

          {/* ══ CLIENTES ══ */}
          {tab === "clientes" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 2 }}>Clientes</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>{CLIENTS.length} clientes • Área do cliente ativa</p>
                </div>
                <button style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700 }} onClick={() => showToast("Funcionalidade disponível no sistema completo")}>+ Novo</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill,minmax(300px,1fr))", gap: 14 }}>
                {CLIENTS.map((c, i) => (
                  <div key={c.id} className="ci feat-hover" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "18px", animationDelay: `${i * .06}s`, transition: "all .2s" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(124,111,251,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 700, color: "#7c6ffb" }}>{c.name[0]}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>{c.phone}</div>
                        </div>
                      </div>
                      <Badge status={c.status} />
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10 }}>{c.email}</div>
                    <div style={{ background: "#0f1117", borderRadius: 8, padding: "10px 12px", marginBottom: 12 }}>
                      <div style={{ fontSize: 11, color: "#475569", marginBottom: 5 }}>Projeto atual</div>
                      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>{c.project}</div>
                      <div style={{ height: 5, background: "#1e2433", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${c.progress}%`, background: c.progress >= 75 ? "#22c55e" : c.progress >= 40 ? "#f59e0b" : "#7c6ffb", borderRadius: 3 }} />
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 4, textAlign: "right" }}>{c.progress}% concluído</div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="gb" onClick={() => showToast("💬 WhatsApp aberto!")} style={{ flex: 1, padding: "8px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#22c55e", fontSize: 12, transition: "background .15s" }}>📱 WhatsApp</button>
                      <button className="gb" onClick={() => showToast("📄 Abrindo área do cliente...")} style={{ flex: 1, padding: "8px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#7c6ffb", fontSize: 12, transition: "background .15s" }}>🌐 Portal</button>
                      <button className="gb" onClick={() => showToast("📄 Gerando proposta em PDF...")} style={{ flex: 1, padding: "8px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#f0b429", fontSize: 12, transition: "background .15s" }}>📄 PDF</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══ COBRANÇAS ══ */}
          {tab === "cobranças" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 2 }}>Cobranças</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>{charges.length} cobranças • 3 automáticas</p>
                </div>
                <button style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700 }} onClick={() => showToast("Nova cobrança criada!")}>+ Nova</button>
              </div>

              {/* Auto info */}
              <div style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 12, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 20 }}>🤖</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#22c55e" }}>3 cobranças automáticas ativas</div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>Serão enviadas via WhatsApp automaticamente no vencimento — sem você precisar fazer nada.</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {charges.map((ch, i) => {
                  const client = CLIENTS.find(c => c.id === ch.clientId);
                  return (
                    <div key={ch.id} className="ci" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: isMobile ? "14px" : "16px 20px", animationDelay: `${i * .05}s` }}>
                      <div style={{ display: "flex", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 12, flexWrap: isMobile ? "wrap" : "nowrap" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                            <span style={{ fontSize: 14, fontWeight: 600 }}>{ch.desc}</span>
                            {ch.auto && <span style={{ fontSize: 10, background: "rgba(124,111,251,0.15)", color: "#7c6ffb", padding: "2px 8px", borderRadius: 10, fontWeight: 700 }}>🤖 AUTO</span>}
                          </div>
                          <div style={{ fontSize: 12, color: "#64748b" }}>{client?.name} • Vence {new Date(ch.due + "T00:00:00").toLocaleDateString("pt-BR")}</div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0, flexWrap: "wrap" }}>
                          <span style={{ fontSize: isMobile ? 16 : 18, fontWeight: 700 }}>{fmt(ch.value)}</span>
                          <Badge status={ch.status} />
                          {ch.status !== "pago" && (
                            <button onClick={() => markPaid(ch.id)} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, border: "none", background: "rgba(34,197,94,0.15)", color: "#22c55e", fontWeight: 600 }}>✓ Pago</button>
                          )}
                          <button onClick={() => showToast("📱 Cobrança enviada via WhatsApp!")} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#94a3b8" }}>📱 Enviar</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ══ AGENDA ══ */}
          {tab === "agenda" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 2 }}>Agenda</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>Maio 2026 • 5 eventos</p>
                </div>
                <button style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700 }} onClick={() => showToast("Evento adicionado!")}>+ Evento</button>
              </div>

              {/* Mini calendar */}
              <Card style={{ padding: "20px", marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>Maio 2026</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button style={{ background: "#1e2433", border: "none", color: "#94a3b8", borderRadius: 6, padding: "4px 10px", fontSize: 13 }}>‹</button>
                    <button style={{ background: "#1e2433", border: "none", color: "#94a3b8", borderRadius: 6, padding: "4px 10px", fontSize: 13 }}>›</button>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, textAlign: "center" }}>
                  {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d => <div key={d} style={{ fontSize: 11, color: "#475569", fontWeight: 600, padding: "4px 0" }}>{d}</div>)}
                  {[...Array(3)].map((_, i) => <div key={`e${i}`} />)}
                  {[...Array(31)].map((_, i) => {
                    const day = i + 1;
                    const hasEvent = EVENTS.some(e => parseInt(e.date.split("-")[2]) === day);
                    const isToday = day === 16;
                    return (
                      <div key={day} style={{ padding: "6px 0", borderRadius: 8, background: isToday ? "#7c6ffb" : "transparent", color: isToday ? "#fff" : hasEvent ? "#7c6ffb" : "#e2e8f0", fontSize: 13, fontWeight: isToday || hasEvent ? 700 : 400, position: "relative", cursor: "pointer" }}>
                        {day}
                        {hasEvent && !isToday && <div style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: "#7c6ffb" }} />}
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Events list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {EVENTS.map((ev, i) => (
                  <div key={ev.id} className="ci rh" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, transition: "background .15s", animationDelay: `${i * .05}s` }}>
                    <div style={{ width: 4, height: 40, borderRadius: 2, background: SC[ev.type], flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{ev.title}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{new Date(ev.date + "T00:00:00").toLocaleDateString("pt-BR")} às {ev.time} • {ev.client}</div>
                    </div>
                    <Badge status={ev.type} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══ MENSAGENS ══ */}
          {tab === "mensagens" && (
            <div>
              <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 4 }}>Mensagens</h1>
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 18 }}>WhatsApp & E-mail centralizados</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {messages.map((m, i) => (
                  <div key={m.id} className="ci rh" onClick={() => markRead(m.id)} style={{ background: !m.read ? "rgba(124,111,251,0.06)" : "#13161f", border: `1px solid ${!m.read ? "rgba(124,111,251,0.2)" : "#1e2433"}`, borderRadius: 14, padding: "16px 18px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", transition: "background .15s", animationDelay: `${i * .06}s` }}>
                    <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(124,111,251,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 700, color: "#7c6ffb", flexShrink: 0, position: "relative" }}>
                      {m.client[0]}
                      {!m.read && <div style={{ position: "absolute", top: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: "#7c6ffb", border: "2px solid #0f1117" }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 14, fontWeight: !m.read ? 700 : 500 }}>{m.client}</span>
                        <span style={{ fontSize: 12 }}>{m.channel === "whatsapp" ? "📱" : "📧"}</span>
                        <span style={{ fontSize: 11, color: "#475569", marginLeft: "auto" }}>{m.time}</span>
                      </div>
                      <div style={{ fontSize: 13, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.msg}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14 }}>
                <button onClick={() => setShowAI(true)} style={{ width: "100%", padding: "12px", background: "rgba(124,111,251,0.08)", border: "1px dashed rgba(124,111,251,0.3)", borderRadius: 12, color: "#7c6ffb", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>✨ Usar IA para redigir resposta</button>
              </div>
            </div>
          )}

          {/* ══ ARQUIVOS ══ */}
          {tab === "arquivos" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 2 }}>Arquivos</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>Backup automático ativo • 6.73 MB usados</p>
                </div>
                <button onClick={() => showToast("📁 Arquivo enviado!")} style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700 }}>+ Upload</button>
              </div>
              <Card style={{ padding: "14px", marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 24 }}>☁️</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Backup automático na nuvem</div>
                  <div style={{ height: 6, background: "#1e2433", borderRadius: 3 }}><div style={{ height: "100%", width: "7%", background: "#22c55e", borderRadius: 3 }} /></div>
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>6.73 MB de 10 GB usados • Último backup: hoje às 03:00</div>
                </div>
              </Card>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)", gap: 12 }}>
                {FILES.map((f, i) => (
                  <div key={f.id} className="ci rh" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", transition: "background .15s", animationDelay: `${i * .06}s` }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, background: f.type === "pdf" ? "rgba(239,68,68,0.12)" : f.type === "img" ? "rgba(34,197,94,0.12)" : "rgba(245,158,11,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                      {f.type === "pdf" ? "📄" : f.type === "img" ? "🖼️" : "📦"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{f.size} • {f.date} • {CLIENTS.find(c => c.id === f.clientId)?.name}</div>
                    </div>
                    <button onClick={() => showToast("⬇️ Download iniciado!")} style={{ background: "none", border: "none", color: "#7c6ffb", fontSize: 18, cursor: "pointer" }}>⬇</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══ MÉTRICAS ══ */}
          {tab === "metricas" && (
            <div>
              <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 4 }}>Métricas & Relatórios</h1>
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 20 }}>Maio 2026 • Atualizado agora</p>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
                {METRICS.map((m, i) => (
                  <div key={i} className="ci" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: isMobile ? "14px 12px" : "18px", animationDelay: `${i * .06}s` }}>
                    <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>{m.label}</div>
                    <div style={{ fontSize: isMobile ? 16 : 20, fontWeight: 700, marginBottom: m.change ? 6 : 0 }}>{m.value}</div>
                    {m.change && <div style={{ fontSize: 12, color: m.up ? "#22c55e" : "#ef4444", fontWeight: 600 }}>{m.up ? "▲" : "▼"} {m.change}</div>}
                  </div>
                ))}
              </div>

              {/* Bar chart visual */}
              <Card style={{ padding: "20px", marginBottom: 16 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Faturamento Mensal (R$)</div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
                  {[
                    { m: "Fev", v: 4200 },
                    { m: "Mar", v: 6800 },
                    { m: "Abr", v: 5100 },
                    { m: "Mai", v: 9350 },
                  ].map((d, i) => (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>R${(d.v / 1000).toFixed(1)}k</div>
                      <div style={{ width: "100%", background: i === 3 ? "#7c6ffb" : "#1e2433", borderRadius: "6px 6px 0 0", height: `${(d.v / 9350) * 100}px`, transition: "height 1s ease", position: "relative", overflow: "hidden" }}>
                        {i === 3 && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(124,111,251,0.3),transparent)" }} />}
                      </div>
                      <div style={{ fontSize: 11, color: i === 3 ? "#7c6ffb" : "#64748b", fontWeight: i === 3 ? 700 : 400 }}>{d.m}</div>
                    </div>
                  ))}
                </div>
              </Card>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
                <Card style={{ padding: "18px" }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Por Status de Cobrança</div>
                  {[
                    { label: "Pagas", value: totalRecebido, total: 9350, color: "#22c55e" },
                    { label: "Pendentes", value: totalReceber, total: 9350, color: "#f59e0b" },
                    { label: "Vencidas", value: 950, total: 9350, color: "#ef4444" },
                  ].map((s, i) => (
                    <div key={i} style={{ marginBottom: i < 2 ? 12 : 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13, color: "#94a3b8" }}>{s.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{fmt(s.value)}</span>
                      </div>
                      <div style={{ height: 6, background: "#1e2433", borderRadius: 3 }}>
                        <div style={{ height: "100%", width: `${(s.value / s.total) * 100}%`, background: s.color, borderRadius: 3 }} />
                      </div>
                    </div>
                  ))}
                </Card>
                <Card style={{ padding: "18px" }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Top Clientes</div>
                  {[
                    { name: "Tech Delta", value: 2500 },
                    { name: "Empresa Alpha", value: 4100 },
                    { name: "Studio Beta", value: 1800 },
                    { name: "Loja Gama", value: 950 },
                  ].sort((a, b) => b.value - a.value).map((c, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: i < 3 ? 12 : 0 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(124,111,251,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#7c6ffb", flexShrink: 0 }}>{c.name[0]}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{fmt(c.value)}</div>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#22c55e" }}>#{i + 1}</span>
                    </div>
                  ))}
                </Card>
              </div>
            </div>
          )}

          {/* ══ AUTOMAÇÕES ══ */}
          {tab === "automacoes" && (
            <div>
              <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 4 }}>Automações</h1>
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 18 }}>Configure mensagens e cobranças automáticas</p>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                {automations.map((a, i) => (
                  <div key={a.id} className="ci" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, animationDelay: `${i * .06}s` }}>
                    <div style={{ fontSize: 24, flexShrink: 0 }}>{a.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{a.name}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{a.desc}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: a.active ? "#22c55e" : "#475569" }}>{a.active ? "Ativa" : "Inativa"}</span>
                      <Toggle active={a.active} onChange={(v) => { setAutomations(aut => aut.map(x => x.id === a.id ? { ...x, active: v } : x)); showToast(v ? `✅ "${a.name}" ativada!` : `⏸ "${a.name}" pausada`); }} />
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={() => setShowAI(true)} style={{ width: "100%", padding: "14px", background: "rgba(124,111,251,0.08)", border: "1px dashed rgba(124,111,251,0.3)", borderRadius: 14, color: "#7c6ffb", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                ✨ Criar automação com IA
              </button>
            </div>
          )}

          {/* ══ EQUIPE ══ */}
          {tab === "equipe" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: isMobile ? 20 : 24, fontWeight: 800, marginBottom: 2 }}>Equipe</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>3 usuários • Plano Premium (até 5)</p>
                </div>
                <button onClick={() => showToast("Convite enviado!")} style={{ background: "#7c6ffb", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700 }}>+ Convidar</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {TEAM.map((member, i) => (
                  <div key={member.id} className="ci" style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14, animationDelay: `${i * .07}s` }}>
                    <div style={{ position: "relative" }}>
                      <div style={{ width: 46, height: 46, borderRadius: "50%", background: `${member.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: member.color }}>{member.avatar}</div>
                      <div style={{ position: "absolute", bottom: 0, right: 0, width: 12, height: 12, borderRadius: "50%", background: member.online ? "#22c55e" : "#475569", border: "2px solid #13161f" }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{member.name}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{member.role} • {member.online ? "Online" : "Offline"}</div>
                    </div>
                    {member.id !== 1 && (
                      <button className="gb" onClick={() => showToast("Permissões salvas!")} style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#94a3b8", transition: "background .15s" }}>Editar acesso</button>
                    )}
                    {member.id === 1 && <span style={{ fontSize: 11, background: "rgba(240,180,41,0.15)", color: "#f0b429", padding: "4px 10px", borderRadius: 20, fontWeight: 700 }}>Admin</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* BOTTOM NAV mobile */}
        {isMobile && (
          <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 50, background: "#13161f", borderTop: "1px solid #1e2433", display: "flex", justifyContent: "space-around", padding: "10px 0 20px" }}>
            {mobileNav.map(item => (
              <button key={item.id} onClick={() => setTab(item.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, border: "none", background: "transparent", color: tab === item.id ? "#7c6ffb" : "#475569", fontSize: 11, fontWeight: tab === item.id ? 700 : 400, padding: "4px 12px", transition: "color .15s", position: "relative" }}>
                <span style={{ fontSize: 20 }}>{item.icon}</span>
                {item.label}
                {item.badge > 0 && <div style={{ position: "absolute", top: 0, right: 8, background: "#ef4444", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{item.badge}</div>}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* TOAST */}
      {toast && (
        <div style={{ position: "fixed", bottom: isMobile ? 90 : 24, left: isMobile ? 16 : "auto", right: 16, zIndex: 300, background: "#22c55e", color: "#fff", padding: "13px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, animation: "toastIn .3s ease", boxShadow: "0 8px 32px rgba(0,0,0,0.4)", textAlign: isMobile ? "center" : "left", maxWidth: isMobile ? "calc(100% - 32px)" : 320 }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
