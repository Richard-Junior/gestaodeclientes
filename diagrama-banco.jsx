import { useState } from "react";

const TABLES = [
  {
    name: "planos", color: "#f0b429", icon: "💎", x: 20, y: 20,
    fields: [
      { name: "id", type: "SERIAL PK", pk: true },
      { name: "nome", type: "VARCHAR(50)" },
      { name: "preco_mensal", type: "DECIMAL(10,2)" },
      { name: "preco_anual", type: "DECIMAL(10,2)" },
      { name: "max_usuarios", type: "INT" },
      { name: "max_clientes", type: "INT" },
      { name: "recursos", type: "JSONB" },
    ]
  },
  {
    name: "empresas", color: "#7c6ffb", icon: "🏢", x: 280, y: 20,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "nome", type: "VARCHAR(150)" },
      { name: "email", type: "VARCHAR(150)" },
      { name: "plano_id", type: "INT FK→planos", fk: true },
      { name: "plano_status", type: "VARCHAR(20)" },
      { name: "storage_usado", type: "INT" },
    ]
  },
  {
    name: "usuarios", color: "#7c6ffb", icon: "👤", x: 560, y: 20,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "nome", type: "VARCHAR(100)" },
      { name: "email", type: "VARCHAR(150)" },
      { name: "role", type: "VARCHAR(20)" },
      { name: "cargo", type: "VARCHAR(80)" },
    ]
  },
  {
    name: "assinaturas", color: "#f0b429", icon: "💳", x: 20, y: 240,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "plano_id", type: "INT FK→planos", fk: true },
      { name: "ciclo", type: "VARCHAR(10)" },
      { name: "valor", type: "DECIMAL(10,2)" },
      { name: "status", type: "VARCHAR(20)" },
      { name: "gateway", type: "VARCHAR(30)" },
    ]
  },
  {
    name: "clientes", color: "#22c55e", icon: "🤝", x: 280, y: 240,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "nome", type: "VARCHAR(150)" },
      { name: "email", type: "VARCHAR(150)" },
      { name: "whatsapp", type: "VARCHAR(20)" },
      { name: "status", type: "VARCHAR(15)" },
      { name: "portal_token", type: "UUID" },
    ]
  },
  {
    name: "sessoes", color: "#64748b", icon: "🔑", x: 560, y: 240,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "usuario_id", type: "UUID FK→usuarios", fk: true },
      { name: "refresh_token", type: "TEXT" },
      { name: "dispositivo", type: "TEXT" },
      { name: "ip_address", type: "INET" },
      { name: "expira_em", type: "TIMESTAMPTZ" },
    ]
  },
  {
    name: "projetos", color: "#22c55e", icon: "📁", x: 20, y: 480,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "cliente_id", type: "UUID FK→clientes", fk: true },
      { name: "responsavel_id", type: "UUID FK→usuarios", fk: true },
      { name: "nome", type: "VARCHAR(200)" },
      { name: "status", type: "VARCHAR(20)" },
      { name: "progresso", type: "INT (0-100)" },
    ]
  },
  {
    name: "tarefas", color: "#22c55e", icon: "✅", x: 280, y: 480,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "projeto_id", type: "UUID FK→projetos", fk: true },
      { name: "responsavel_id", type: "UUID FK→usuarios", fk: true },
      { name: "titulo", type: "VARCHAR(250)" },
      { name: "status", type: "VARCHAR(20)" },
      { name: "prioridade", type: "VARCHAR(10)" },
      { name: "prazo_em", type: "DATE" },
    ]
  },
  {
    name: "cobrancas", color: "#f59e0b", icon: "💰", x: 560, y: 480,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "cliente_id", type: "UUID FK→clientes", fk: true },
      { name: "projeto_id", type: "UUID FK→projetos", fk: true },
      { name: "valor", type: "DECIMAL(12,2)" },
      { name: "status", type: "VARCHAR(15)" },
      { name: "automatica", type: "BOOLEAN" },
    ]
  },
  {
    name: "propostas", color: "#a855f7", icon: "📄", x: 20, y: 720,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "cliente_id", type: "UUID FK→clientes", fk: true },
      { name: "titulo", type: "VARCHAR(200)" },
      { name: "tipo", type: "proposta/contrato" },
      { name: "status", type: "VARCHAR(20)" },
      { name: "pdf_url", type: "TEXT" },
    ]
  },
  {
    name: "assinaturas_digitais", color: "#a855f7", icon: "✍️", x: 280, y: 720,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "proposta_id", type: "UUID FK→propostas", fk: true },
      { name: "signatario_nome", type: "VARCHAR(150)" },
      { name: "signatario_email", type: "VARCHAR(150)" },
      { name: "ip_address", type: "INET" },
      { name: "status", type: "VARCHAR(15)" },
      { name: "assinado_em", type: "TIMESTAMPTZ" },
    ]
  },
  {
    name: "eventos", color: "#06b6d4", icon: "📅", x: 560, y: 720,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "cliente_id", type: "UUID FK→clientes", fk: true },
      { name: "projeto_id", type: "UUID FK→projetos", fk: true },
      { name: "titulo", type: "VARCHAR(200)" },
      { name: "tipo", type: "VARCHAR(20)" },
      { name: "inicio_em", type: "TIMESTAMPTZ" },
    ]
  },
  {
    name: "mensagens", color: "#06b6d4", icon: "💬", x: 20, y: 960,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "cliente_id", type: "UUID FK→clientes", fk: true },
      { name: "canal", type: "whatsapp/email/sms" },
      { name: "direcao", type: "enviada/recebida" },
      { name: "conteudo", type: "TEXT" },
      { name: "automatica", type: "BOOLEAN" },
    ]
  },
  {
    name: "automacoes", color: "#ef4444", icon: "🤖", x: 280, y: 960,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "nome", type: "VARCHAR(150)" },
      { name: "tipo", type: "VARCHAR(40)" },
      { name: "canal", type: "VARCHAR(15)" },
      { name: "gatilho", type: "JSONB" },
      { name: "template", type: "TEXT" },
    ]
  },
  {
    name: "arquivos", color: "#ef4444", icon: "📎", x: 560, y: 960,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "cliente_id", type: "UUID FK→clientes", fk: true },
      { name: "projeto_id", type: "UUID FK→projetos", fk: true },
      { name: "nome_original", type: "VARCHAR(255)" },
      { name: "tamanho_bytes", type: "BIGINT" },
      { name: "categoria", type: "VARCHAR(30)" },
    ]
  },
  {
    name: "notificacoes", color: "#64748b", icon: "🔔", x: 20, y: 1200,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "usuario_id", type: "UUID FK→usuarios", fk: true },
      { name: "tipo", type: "VARCHAR(40)" },
      { name: "titulo", type: "VARCHAR(200)" },
      { name: "lida", type: "BOOLEAN" },
    ]
  },
  {
    name: "metricas_mensais", color: "#64748b", icon: "📊", x: 280, y: 1200,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "ano", type: "INT" },
      { name: "mes", type: "INT" },
      { name: "faturamento", type: "DECIMAL(14,2)" },
      { name: "recebido", type: "DECIMAL(14,2)" },
      { name: "inadimplente", type: "DECIMAL(14,2)" },
    ]
  },
  {
    name: "backups", color: "#64748b", icon: "☁️", x: 560, y: 1200,
    fields: [
      { name: "id", type: "UUID PK", pk: true },
      { name: "empresa_id", type: "UUID FK→empresas", fk: true },
      { name: "tipo", type: "automatico/manual" },
      { name: "status", type: "VARCHAR(15)" },
      { name: "tamanho_bytes", type: "BIGINT" },
      { name: "url", type: "TEXT" },
    ]
  },
];

const RELATIONS = [
  { from: "planos",      to: "empresas",             label: "1:N" },
  { from: "planos",      to: "assinaturas",           label: "1:N" },
  { from: "empresas",    to: "usuarios",              label: "1:N" },
  { from: "empresas",    to: "assinaturas",           label: "1:N" },
  { from: "empresas",    to: "clientes",              label: "1:N" },
  { from: "empresas",    to: "projetos",              label: "1:N" },
  { from: "empresas",    to: "cobrancas",             label: "1:N" },
  { from: "empresas",    to: "propostas",             label: "1:N" },
  { from: "empresas",    to: "eventos",               label: "1:N" },
  { from: "empresas",    to: "mensagens",             label: "1:N" },
  { from: "empresas",    to: "automacoes",            label: "1:N" },
  { from: "empresas",    to: "arquivos",              label: "1:N" },
  { from: "usuarios",    to: "sessoes",               label: "1:N" },
  { from: "clientes",    to: "projetos",              label: "1:N" },
  { from: "clientes",    to: "cobrancas",             label: "1:N" },
  { from: "clientes",    to: "propostas",             label: "1:N" },
  { from: "clientes",    to: "eventos",               label: "1:N" },
  { from: "clientes",    to: "mensagens",             label: "1:N" },
  { from: "projetos",    to: "tarefas",               label: "1:N" },
  { from: "projetos",    to: "cobrancas",             label: "1:N" },
  { from: "projetos",    to: "eventos",               label: "1:N" },
  { from: "projetos",    to: "arquivos",              label: "1:N" },
  { from: "propostas",   to: "assinaturas_digitais",  label: "1:N" },
];

const TABLE_W = 220;
const ROW_H = 26;
const HEADER_H = 44;

function getTableCenter(t) {
  const h = HEADER_H + t.fields.length * ROW_H + 8;
  return { x: t.x + TABLE_W / 2, y: t.y + h / 2 };
}

function getTableEdge(t, tx, ty) {
  const h = HEADER_H + t.fields.length * ROW_H + 8;
  const cx = t.x + TABLE_W / 2;
  const cy = t.y + h / 2;
  const dx = tx - cx, dy = ty - cy;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? { x: t.x + TABLE_W, y: cy } : { x: t.x, y: cy };
  }
  return dy > 0 ? { x: cx, y: t.y + h } : { x: cx, y: t.y };
}

export default function App() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [zoom, setZoom] = useState(0.72);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [filter, setFilter] = useState("todas");

  const CANVAS_W = 800;
  const CANVAS_H = 1380;

  const colorGroups = [
    { label: "Todas", value: "todas", color: "#64748b" },
    { label: "SaaS/Planos", value: "#f0b429", color: "#f0b429" },
    { label: "Core", value: "#7c6ffb", color: "#7c6ffb" },
    { label: "Clientes/Projetos", value: "#22c55e", color: "#22c55e" },
    { label: "Cobranças", value: "#f59e0b", color: "#f59e0b" },
    { label: "Contratos", value: "#a855f7", color: "#a855f7" },
    { label: "Comunicação", value: "#06b6d4", color: "#06b6d4" },
    { label: "Automação", value: "#ef4444", color: "#ef4444" },
    { label: "Sistema", value: "#64748b", color: "#64748b" },
  ];

  const filteredTables = TABLES.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "todas" || t.color === filter;
    return matchSearch && matchFilter;
  });

  const filteredNames = new Set(filteredTables.map(t => t.name));

  const visibleRelations = RELATIONS.filter(r =>
    filteredNames.has(r.from) && filteredNames.has(r.to)
  );

  const handleMouseDown = (e) => {
    if (e.target.closest(".table-node")) return;
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };
  const handleMouseMove = (e) => {
    if (!dragging) return;
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => setDragging(false);

  const sel = selected ? TABLES.find(t => t.name === selected) : null;

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", background: "#0a0c12", minHeight: "100vh", color: "#e2e8f0", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&family=JetBrains+Mono:wght@400;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        button { cursor: pointer; font-family: inherit; } input { font-family: inherit; outline: none; }
        .table-node { transition: filter 0.15s; }
        .table-node:hover { filter: brightness(1.08); }
        .filter-btn:hover { opacity: 0.85; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#13161f", borderBottom: "1px solid #1e2433", padding: "14px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17, color: "#7c6ffb" }}>Gestão De Clientes</div>
          <div style={{ fontSize: 11, color: "#475569" }}>Diagrama do Banco de Dados • {TABLES.length} tabelas • {RELATIONS.length} relações</div>
        </div>

        {/* Search */}
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Buscar tabela..."
          style={{ background: "#0f1117", border: "1px solid #1e2433", borderRadius: 8, padding: "7px 12px", color: "#e2e8f0", fontSize: 13, width: 180 }}
        />

        {/* Filters */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {colorGroups.map(g => (
            <button key={g.value} className="filter-btn" onClick={() => setFilter(g.value)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 20, border: `1px solid ${filter === g.value ? g.color : "#1e2433"}`, background: filter === g.value ? `${g.color}22` : "transparent", color: filter === g.value ? g.color : "#64748b", fontWeight: filter === g.value ? 700 : 400, transition: "all .15s" }}>
              {g.label}
            </button>
          ))}
        </div>

        {/* Zoom */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} style={{ background: "#1e2433", border: "none", color: "#94a3b8", borderRadius: 6, padding: "4px 10px", fontSize: 16 }}>−</button>
          <span style={{ fontSize: 12, color: "#64748b", minWidth: 40, textAlign: "center" }}>{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} style={{ background: "#1e2433", border: "none", color: "#94a3b8", borderRadius: 6, padding: "4px 10px", fontSize: 16 }}>+</button>
          <button onClick={() => { setZoom(0.72); setOffset({ x: 0, y: 0 }); }} style={{ background: "#1e2433", border: "none", color: "#7c6ffb", borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>Reset</button>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Canvas */}
        <div
          style={{ flex: 1, overflow: "hidden", position: "relative", cursor: dragging ? "grabbing" : "grab" }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <svg
            width="100%"
            height="100%"
            style={{ position: "absolute", inset: 0 }}
            viewBox={`${-offset.x / zoom} ${-offset.y / zoom} ${1200 / zoom} ${900 / zoom}`}
          >
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1a1d27" strokeWidth="0.5" />
              </pattern>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#334155" />
              </marker>
            </defs>
            <rect width="10000" height="10000" x="-2000" y="-2000" fill="url(#grid)" />

            {/* Relations */}
            {visibleRelations.map((rel, i) => {
              const fromT = TABLES.find(t => t.name === rel.from);
              const toT = TABLES.find(t => t.name === rel.to);
              if (!fromT || !toT) return null;
              const fc = getTableCenter(fromT);
              const tc = getTableCenter(toT);
              const fe = getTableEdge(fromT, tc.x, tc.y);
              const te = getTableEdge(toT, fc.x, fc.y);
              const mx = (fe.x + te.x) / 2;
              const my = (fe.y + te.y) / 2;
              const isHighlighted = selected === rel.from || selected === rel.to;
              return (
                <g key={i}>
                  <path
                    d={`M${fe.x},${fe.y} C${mx},${fe.y} ${mx},${te.y} ${te.x},${te.y}`}
                    fill="none"
                    stroke={isHighlighted ? "#7c6ffb" : "#1e2433"}
                    strokeWidth={isHighlighted ? 2 : 1}
                    markerEnd="url(#arrow)"
                    opacity={selected && !isHighlighted ? 0.2 : 1}
                  />
                  <text x={mx} y={my - 4} fontSize="9" fill={isHighlighted ? "#7c6ffb" : "#334155"} textAnchor="middle" fontFamily="JetBrains Mono">{rel.label}</text>
                </g>
              );
            })}

            {/* Tables */}
            {filteredTables.map((table) => {
              const h = HEADER_H + table.fields.length * ROW_H + 8;
              const isSelected = selected === table.name;
              const isRelated = selected && RELATIONS.some(r =>
                (r.from === selected && r.to === table.name) ||
                (r.to === selected && r.from === table.name)
              );
              const dimmed = selected && !isSelected && !isRelated;

              return (
                <g
                  key={table.name}
                  className="table-node"
                  transform={`translate(${table.x}, ${table.y})`}
                  onClick={() => setSelected(selected === table.name ? null : table.name)}
                  style={{ cursor: "pointer" }}
                  opacity={dimmed ? 0.25 : 1}
                >
                  {/* Shadow */}
                  <rect x="3" y="3" width={TABLE_W} height={h} rx="10" fill="rgba(0,0,0,0.4)" />

                  {/* Card */}
                  <rect width={TABLE_W} height={h} rx="10"
                    fill="#13161f"
                    stroke={isSelected ? table.color : isRelated ? "#334155" : "#1e2433"}
                    strokeWidth={isSelected ? 2 : 1}
                  />

                  {/* Header */}
                  <rect width={TABLE_W} height={HEADER_H} rx="10" fill={`${table.color}18`} />
                  <rect y={HEADER_H - 10} width={TABLE_W} height={10} fill={`${table.color}18`} />
                  <rect x="0" y="0" width="4" height={HEADER_H} rx="2" fill={table.color} />

                  <text x="14" y="17" fontSize="14" fill={table.color}>{table.icon}</text>
                  <text x="34" y="18" fontSize="12" fontWeight="700" fill={table.color} fontFamily="'Syne',sans-serif">{table.name}</text>
                  <text x="14" y="33" fontSize="9" fill={`${table.color}88`} fontFamily="JetBrains Mono">{table.fields.length} campos</text>

                  {/* Fields */}
                  {table.fields.map((field, fi) => {
                    const fy = HEADER_H + 6 + fi * ROW_H;
                    return (
                      <g key={field.name}>
                        {fi % 2 === 0 && <rect x="0" y={fy - 2} width={TABLE_W} height={ROW_H} fill="rgba(255,255,255,0.015)" />}
                        {field.pk && <rect x="0" y={fy - 2} width={TABLE_W} height={ROW_H} fill={`${table.color}08`} />}
                        <text x="12" y={fy + 13}
                          fontSize="11"
                          fontFamily="JetBrains Mono"
                          fill={field.pk ? table.color : field.fk ? "#94a3b8" : "#64748b"}
                          fontWeight={field.pk || field.fk ? "600" : "400"}
                        >
                          {field.pk ? "🔑 " : field.fk ? "🔗 " : "   "}{field.name}
                        </text>
                        <text x={TABLE_W - 8} y={fy + 13}
                          fontSize="9"
                          fontFamily="JetBrains Mono"
                          fill={field.pk ? `${table.color}99` : "#334155"}
                          textAnchor="end"
                        >
                          {field.type}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Side panel */}
        <div style={{ width: 260, background: "#13161f", borderLeft: "1px solid #1e2433", padding: "16px", overflowY: "auto", flexShrink: 0 }}>
          {sel ? (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 22 }}>{sel.icon}</span>
                <div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15, color: sel.color }}>{sel.name}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{sel.fields.length} campos</div>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>Campos</div>
                {sel.fields.map(f => (
                  <div key={f.name} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderRadius: 6, background: f.pk ? `${sel.color}10` : "transparent", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, fontFamily: "'JetBrains Mono',monospace", color: f.pk ? sel.color : f.fk ? "#94a3b8" : "#64748b", fontWeight: f.pk || f.fk ? 600 : 400 }}>
                      {f.pk ? "🔑 " : f.fk ? "🔗 " : ""}{f.name}
                    </span>
                    <span style={{ fontSize: 10, color: "#334155", fontFamily: "'JetBrains Mono',monospace" }}>{f.type.split("→")[0]}</span>
                  </div>
                ))}
              </div>

              {/* Relations */}
              {(() => {
                const rels = RELATIONS.filter(r => r.from === sel.name || r.to === sel.name);
                return rels.length > 0 ? (
                  <div>
                    <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>Relacionamentos</div>
                    {rels.map((r, i) => {
                      const isFrom = r.from === sel.name;
                      const other = isFrom ? r.to : r.from;
                      const otherT = TABLES.find(t => t.name === other);
                      return (
                        <div key={i} onClick={() => setSelected(other)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 8, background: "#0f1117", marginBottom: 4, cursor: "pointer" }}>
                          <span style={{ color: otherT?.color, fontSize: 14 }}>{otherT?.icon}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: otherT?.color, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{other}</div>
                            <div style={{ fontSize: 10, color: "#475569" }}>{isFrom ? `este → ${r.label}` : `${r.label} → este`}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null;
              })()}

              <button onClick={() => setSelected(null)} style={{ marginTop: 16, width: "100%", padding: "8px", borderRadius: 8, border: "1px solid #1e2433", background: "transparent", color: "#64748b", fontSize: 13 }}>
                Fechar ✕
              </button>
            </div>
          ) : (
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 14, marginBottom: 4 }}>Diagrama ER</div>
              <div style={{ fontSize: 12, color: "#475569", marginBottom: 20, lineHeight: 1.6 }}>Clique em uma tabela para ver detalhes e relacionamentos.</div>

              <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 }}>Legenda</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                {[
                  { icon: "🔑", label: "Chave Primária (PK)", color: "#f0b429" },
                  { icon: "🔗", label: "Chave Estrangeira (FK)", color: "#94a3b8" },
                  { icon: "→", label: "Relação 1:N", color: "#334155" },
                ].map((l, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, width: 18, textAlign: "center" }}>{l.icon}</span>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{l.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 }}>Módulos</div>
              {colorGroups.slice(1).map(g => {
                const count = TABLES.filter(t => t.color === g.color).length;
                return (
                  <div key={g.value} onClick={() => setFilter(filter === g.value ? "todas" : g.value)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 8, marginBottom: 3, cursor: "pointer", background: filter === g.value ? `${g.color}12` : "transparent" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: g.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: filter === g.value ? g.color : "#64748b", flex: 1 }}>{g.label}</span>
                    <span style={{ fontSize: 11, color: "#334155" }}>{count}</span>
                  </div>
                );
              })}

              <div style={{ marginTop: 20, padding: "12px", background: "#0f1117", borderRadius: 10, border: "1px solid #1e2433" }}>
                <div style={{ fontSize: 11, color: "#475569", marginBottom: 6, fontWeight: 600 }}>Resumo</div>
                {[
                  ["Tabelas", TABLES.length],
                  ["Relações", RELATIONS.length],
                  ["Views", 3],
                  ["Funções/Triggers", 7],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{k}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#7c6ffb" }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
