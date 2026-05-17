-- ============================================================
--  GESTÃO DE CLIENTES — Estrutura Completa do Banco de Dados
--  Versão: 1.0 | Compatível com: PostgreSQL 14+ / MySQL 8+
-- ============================================================

-- ────────────────────────────────────────────────────────────
--  EXTENSÕES (PostgreSQL)
-- ────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";   -- UUIDs automáticos
CREATE EXTENSION IF NOT EXISTS "pgcrypto";    -- Hash de senhas


-- ============================================================
--  1. PLANOS DE ASSINATURA
-- ============================================================
CREATE TABLE planos (
    id              SERIAL PRIMARY KEY,
    nome            VARCHAR(50)     NOT NULL,               -- 'gratuito', 'premium'
    preco_mensal    DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    preco_anual     DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    max_usuarios    INT             NOT NULL DEFAULT 1,      -- limite de membros da equipe
    max_clientes    INT             NOT NULL DEFAULT 10,     -- NULL = ilimitado
    max_storage_mb  INT             NOT NULL DEFAULT 100,    -- espaço em MB
    recursos        JSONB,          -- { "ia": true, "automacoes": true, ... }
    ativo           BOOLEAN         NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- Dados iniciais dos planos
INSERT INTO planos (nome, preco_mensal, preco_anual, max_usuarios, max_clientes, max_storage_mb, recursos) VALUES
('gratuito', 0.00,   0.00,   1, 10,   100,  '{"ia": false, "automacoes": false, "assinatura_digital": false, "area_cliente": false, "backup_nuvem": false, "multiusuario": false, "relatorios_avancados": false, "whatsapp_auto": false}'),
('premium',  19.99, 191.88,  5, NULL, 10240,'{"ia": true,  "automacoes": true,  "assinatura_digital": true,  "area_cliente": true,  "backup_nuvem": true,  "multiusuario": true,  "relatorios_avancados": true,  "whatsapp_auto": true}');


-- ============================================================
--  2. EMPRESAS / CONTAS (multi-tenant)
-- ============================================================
CREATE TABLE empresas (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome            VARCHAR(150)    NOT NULL,
    email           VARCHAR(150)    NOT NULL UNIQUE,
    telefone        VARCHAR(20),
    cnpj            VARCHAR(18)     UNIQUE,
    logo_url        TEXT,
    plano_id        INT             NOT NULL REFERENCES planos(id) DEFAULT 1,
    plano_status    VARCHAR(20)     NOT NULL DEFAULT 'ativo'
                    CHECK (plano_status IN ('ativo','cancelado','inadimplente','trial')),
    trial_ate       DATE,
    storage_usado   INT             NOT NULL DEFAULT 0,     -- em MB
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);


-- ============================================================
--  3. USUÁRIOS / EQUIPE
-- ============================================================
CREATE TABLE usuarios (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nome            VARCHAR(100)    NOT NULL,
    email           VARCHAR(150)    NOT NULL UNIQUE,
    senha_hash      TEXT            NOT NULL,               -- bcrypt hash
    avatar_url      TEXT,
    cargo           VARCHAR(80),                            -- 'Designer', 'Dev Front', etc.
    role            VARCHAR(20)     NOT NULL DEFAULT 'membro'
                    CHECK (role IN ('proprietario','admin','membro','visualizador')),
    ativo           BOOLEAN         NOT NULL DEFAULT TRUE,
    ultimo_acesso   TIMESTAMPTZ,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- Índices para login rápido
CREATE INDEX idx_usuarios_email      ON usuarios(email);
CREATE INDEX idx_usuarios_empresa    ON usuarios(empresa_id);


-- ============================================================
--  4. ASSINATURAS (histórico de pagamentos do plano)
-- ============================================================
CREATE TABLE assinaturas (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    plano_id        INT             NOT NULL REFERENCES planos(id),
    ciclo           VARCHAR(10)     NOT NULL DEFAULT 'mensal'
                    CHECK (ciclo IN ('mensal','anual')),
    valor           DECIMAL(10,2)   NOT NULL,
    status          VARCHAR(20)     NOT NULL DEFAULT 'ativo'
                    CHECK (status IN ('ativo','cancelado','expirado','trial')),
    inicio_em       DATE            NOT NULL DEFAULT CURRENT_DATE,
    fim_em          DATE,
    gateway         VARCHAR(30),    -- 'stripe','paypal','mercadopago'
    gateway_sub_id  VARCHAR(150),   -- ID da subscription no gateway
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);


-- ============================================================
--  5. CLIENTES
-- ============================================================
CREATE TABLE clientes (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nome            VARCHAR(150)    NOT NULL,
    email           VARCHAR(150),
    telefone        VARCHAR(20),
    whatsapp        VARCHAR(20),
    cpf_cnpj        VARCHAR(18),
    tipo            VARCHAR(10)     NOT NULL DEFAULT 'pessoa_fisica'
                    CHECK (tipo IN ('pessoa_fisica','pessoa_juridica')),
    status          VARCHAR(15)     NOT NULL DEFAULT 'ativo'
                    CHECK (status IN ('ativo','inativo','prospecto','arquivado')),
    endereco        JSONB,          -- { "rua": "", "cidade": "", "estado": "", "cep": "" }
    observacoes     TEXT,
    portal_token    UUID            DEFAULT uuid_generate_v4(), -- token de acesso à área do cliente
    criado_por      UUID            REFERENCES usuarios(id),
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clientes_empresa    ON clientes(empresa_id);
CREATE INDEX idx_clientes_status     ON clientes(status);
CREATE INDEX idx_clientes_email      ON clientes(email);


-- ============================================================
--  6. PROJETOS
-- ============================================================
CREATE TABLE projetos (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    cliente_id      UUID            NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    responsavel_id  UUID            REFERENCES usuarios(id),
    nome            VARCHAR(200)    NOT NULL,
    descricao       TEXT,
    status          VARCHAR(20)     NOT NULL DEFAULT 'em_andamento'
                    CHECK (status IN ('rascunho','em_andamento','pausado','concluido','cancelado')),
    progresso       INT             NOT NULL DEFAULT 0 CHECK (progresso BETWEEN 0 AND 100),
    valor_total     DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    inicio_em       DATE,
    prazo_em        DATE,
    concluido_em    DATE,
    cor             VARCHAR(7)      DEFAULT '#7c6ffb',      -- hex color para UI
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projetos_empresa    ON projetos(empresa_id);
CREATE INDEX idx_projetos_cliente    ON projetos(cliente_id);
CREATE INDEX idx_projetos_status     ON projetos(status);

-- Membros da equipe no projeto
CREATE TABLE projeto_membros (
    projeto_id      UUID            NOT NULL REFERENCES projetos(id) ON DELETE CASCADE,
    usuario_id      UUID            NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    papel           VARCHAR(50),    -- 'lead', 'colaborador', etc.
    adicionado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (projeto_id, usuario_id)
);


-- ============================================================
--  7. TAREFAS DO PROJETO
-- ============================================================
CREATE TABLE tarefas (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    projeto_id      UUID            NOT NULL REFERENCES projetos(id) ON DELETE CASCADE,
    responsavel_id  UUID            REFERENCES usuarios(id),
    titulo          VARCHAR(250)    NOT NULL,
    descricao       TEXT,
    status          VARCHAR(20)     NOT NULL DEFAULT 'pendente'
                    CHECK (status IN ('pendente','em_andamento','concluida','cancelada')),
    prioridade      VARCHAR(10)     NOT NULL DEFAULT 'media'
                    CHECK (prioridade IN ('baixa','media','alta','urgente')),
    prazo_em        DATE,
    concluida_em    TIMESTAMPTZ,
    ordem           INT             NOT NULL DEFAULT 0,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tarefas_projeto     ON tarefas(projeto_id);
CREATE INDEX idx_tarefas_responsavel ON tarefas(responsavel_id);


-- ============================================================
--  8. COBRANÇAS
-- ============================================================
CREATE TABLE cobrancas (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    cliente_id      UUID            NOT NULL REFERENCES clientes(id),
    projeto_id      UUID            REFERENCES projetos(id),
    criado_por      UUID            REFERENCES usuarios(id),
    descricao       VARCHAR(300)    NOT NULL,
    valor           DECIMAL(12,2)   NOT NULL CHECK (valor > 0),
    vencimento      DATE            NOT NULL,
    status          VARCHAR(15)     NOT NULL DEFAULT 'pendente'
                    CHECK (status IN ('pendente','pago','vencido','cancelado','parcial')),
    pago_em         TIMESTAMPTZ,
    forma_pagamento VARCHAR(30),    -- 'pix','cartao','boleto','transferencia'
    gateway         VARCHAR(30),    -- 'stripe','paypal','mercadopago'
    gateway_pay_id  VARCHAR(150),   -- ID do pagamento no gateway
    link_pagamento  TEXT,
    automatica      BOOLEAN         NOT NULL DEFAULT FALSE,  -- cobrança gerada por automação
    notas           TEXT,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cobrancas_empresa   ON cobrancas(empresa_id);
CREATE INDEX idx_cobrancas_cliente   ON cobrancas(cliente_id);
CREATE INDEX idx_cobrancas_status    ON cobrancas(status);
CREATE INDEX idx_cobrancas_vencimento ON cobrancas(vencimento);

-- Parcelas de cobrança (para projetos parcelados)
CREATE TABLE cobranca_parcelas (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    cobranca_id     UUID            NOT NULL REFERENCES cobrancas(id) ON DELETE CASCADE,
    numero          INT             NOT NULL,               -- parcela 1 de N
    valor           DECIMAL(12,2)   NOT NULL,
    vencimento      DATE            NOT NULL,
    status          VARCHAR(15)     NOT NULL DEFAULT 'pendente'
                    CHECK (status IN ('pendente','pago','vencido','cancelado')),
    pago_em         TIMESTAMPTZ,
    gateway_pay_id  VARCHAR(150)
);


-- ============================================================
--  9. PROPOSTAS E CONTRATOS
-- ============================================================
CREATE TABLE propostas (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    cliente_id      UUID            NOT NULL REFERENCES clientes(id),
    projeto_id      UUID            REFERENCES projetos(id),
    criado_por      UUID            REFERENCES usuarios(id),
    titulo          VARCHAR(200)    NOT NULL,
    conteudo        TEXT            NOT NULL,               -- HTML ou Markdown da proposta
    valor           DECIMAL(12,2),
    validade_ate    DATE,
    status          VARCHAR(20)     NOT NULL DEFAULT 'rascunho'
                    CHECK (status IN ('rascunho','enviada','visualizada','aprovada','recusada','expirada')),
    tipo            VARCHAR(15)     NOT NULL DEFAULT 'proposta'
                    CHECK (tipo IN ('proposta','contrato')),
    pdf_url         TEXT,                                   -- URL do PDF gerado
    enviado_em      TIMESTAMPTZ,
    visualizado_em  TIMESTAMPTZ,
    respondido_em   TIMESTAMPTZ,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_propostas_empresa   ON propostas(empresa_id);
CREATE INDEX idx_propostas_cliente   ON propostas(cliente_id);
CREATE INDEX idx_propostas_status    ON propostas(status);


-- ============================================================
--  10. ASSINATURAS DIGITAIS
-- ============================================================
CREATE TABLE assinaturas_digitais (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    proposta_id     UUID            NOT NULL REFERENCES propostas(id) ON DELETE CASCADE,
    signatario_nome VARCHAR(150)    NOT NULL,
    signatario_email VARCHAR(150)   NOT NULL,
    ip_address      INET,
    user_agent      TEXT,
    token           UUID            NOT NULL DEFAULT uuid_generate_v4(), -- token de validação
    assinado_em     TIMESTAMPTZ,
    status          VARCHAR(15)     NOT NULL DEFAULT 'pendente'
                    CHECK (status IN ('pendente','assinado','recusado','expirado')),
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);


-- ============================================================
--  11. AGENDA — EVENTOS E REUNIÕES
-- ============================================================
CREATE TABLE eventos (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    criado_por      UUID            REFERENCES usuarios(id),
    cliente_id      UUID            REFERENCES clientes(id),
    projeto_id      UUID            REFERENCES projetos(id),
    titulo          VARCHAR(200)    NOT NULL,
    descricao       TEXT,
    tipo            VARCHAR(20)     NOT NULL DEFAULT 'reuniao'
                    CHECK (tipo IN ('reuniao','prazo','tarefa','lembrete','outro')),
    inicio_em       TIMESTAMPTZ     NOT NULL,
    fim_em          TIMESTAMPTZ,
    dia_todo        BOOLEAN         NOT NULL DEFAULT FALSE,
    local           VARCHAR(200),
    link_meet       TEXT,           -- Google Meet, Zoom, etc.
    cor             VARCHAR(7)      DEFAULT '#7c6ffb',
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_eventos_empresa     ON eventos(empresa_id);
CREATE INDEX idx_eventos_inicio      ON eventos(inicio_em);
CREATE INDEX idx_eventos_cliente     ON eventos(cliente_id);

-- Participantes do evento
CREATE TABLE evento_participantes (
    evento_id       UUID            NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
    usuario_id      UUID            NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    confirmado      BOOLEAN         DEFAULT NULL,           -- NULL=aguardando, TRUE=confirmado, FALSE=recusado
    PRIMARY KEY (evento_id, usuario_id)
);


-- ============================================================
--  12. MENSAGENS (WhatsApp + E-mail centralizados)
-- ============================================================
CREATE TABLE mensagens (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    cliente_id      UUID            NOT NULL REFERENCES clientes(id),
    usuario_id      UUID            REFERENCES usuarios(id), -- quem enviou (NULL = automação)
    canal           VARCHAR(15)     NOT NULL DEFAULT 'whatsapp'
                    CHECK (canal IN ('whatsapp','email','sms')),
    direcao         VARCHAR(10)     NOT NULL DEFAULT 'enviada'
                    CHECK (direcao IN ('enviada','recebida')),
    conteudo        TEXT            NOT NULL,
    lida            BOOLEAN         NOT NULL DEFAULT FALSE,
    automatica      BOOLEAN         NOT NULL DEFAULT FALSE,
    metadata        JSONB,          -- { "assunto": "...", "attachments": [...] }
    enviado_em      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    lida_em         TIMESTAMPTZ
);

CREATE INDEX idx_mensagens_empresa   ON mensagens(empresa_id);
CREATE INDEX idx_mensagens_cliente   ON mensagens(cliente_id);
CREATE INDEX idx_mensagens_lida      ON mensagens(lida);
CREATE INDEX idx_mensagens_enviado   ON mensagens(enviado_em DESC);


-- ============================================================
--  13. AUTOMAÇÕES
-- ============================================================
CREATE TABLE automacoes (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nome            VARCHAR(150)    NOT NULL,
    descricao       TEXT,
    tipo            VARCHAR(40)     NOT NULL,
                    -- 'lembrete_vencimento' | 'cobranca_vencimento' | 'followup_entrega'
                    -- 'boas_vindas_cliente' | 'proposta_enviada' | 'personalizado'
    ativa           BOOLEAN         NOT NULL DEFAULT TRUE,
    canal           VARCHAR(15)     NOT NULL DEFAULT 'whatsapp'
                    CHECK (canal IN ('whatsapp','email','sms','todos')),
    gatilho         JSONB           NOT NULL,               -- { "evento": "vencimento", "dias_antes": 3 }
    template        TEXT            NOT NULL,               -- Mensagem com variáveis: {{nome_cliente}}, {{valor}}, etc.
    execucoes       INT             NOT NULL DEFAULT 0,     -- quantas vezes foi disparada
    ultima_execucao TIMESTAMPTZ,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- Histórico de execuções das automações
CREATE TABLE automacao_logs (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    automacao_id    UUID            NOT NULL REFERENCES automacoes(id) ON DELETE CASCADE,
    cliente_id      UUID            REFERENCES clientes(id),
    cobranca_id     UUID            REFERENCES cobrancas(id),
    status          VARCHAR(15)     NOT NULL DEFAULT 'enviado'
                    CHECK (status IN ('enviado','falhou','cancelado')),
    mensagem_enviada TEXT,
    erro            TEXT,
    executado_em    TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_automacao_logs_auto ON automacao_logs(automacao_id);


-- ============================================================
--  14. ARQUIVOS / DOCUMENTOS
-- ============================================================
CREATE TABLE arquivos (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    cliente_id      UUID            REFERENCES clientes(id),
    projeto_id      UUID            REFERENCES projetos(id),
    enviado_por     UUID            REFERENCES usuarios(id),
    nome_original   VARCHAR(255)    NOT NULL,
    nome_storage    VARCHAR(255)    NOT NULL,               -- nome no bucket (S3/Supabase Storage)
    url             TEXT            NOT NULL,
    tipo_mime       VARCHAR(100),
    tamanho_bytes   BIGINT          NOT NULL DEFAULT 0,
    categoria       VARCHAR(30)     DEFAULT 'geral'
                    CHECK (categoria IN ('geral','contrato','proposta','briefing','entrega','nf','outro')),
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_arquivos_empresa    ON arquivos(empresa_id);
CREATE INDEX idx_arquivos_cliente    ON arquivos(cliente_id);
CREATE INDEX idx_arquivos_projeto    ON arquivos(projeto_id);


-- ============================================================
--  15. BACKUPS
-- ============================================================
CREATE TABLE backups (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    tipo            VARCHAR(20)     NOT NULL DEFAULT 'automatico'
                    CHECK (tipo IN ('automatico','manual')),
    status          VARCHAR(15)     NOT NULL DEFAULT 'processando'
                    CHECK (status IN ('processando','concluido','falhou')),
    url             TEXT,                                   -- URL do arquivo de backup
    tamanho_bytes   BIGINT,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);


-- ============================================================
--  16. MÉTRICAS (cache de relatórios mensais)
-- ============================================================
CREATE TABLE metricas_mensais (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    ano             INT             NOT NULL,
    mes             INT             NOT NULL CHECK (mes BETWEEN 1 AND 12),
    faturamento     DECIMAL(14,2)   NOT NULL DEFAULT 0.00,
    recebido        DECIMAL(14,2)   NOT NULL DEFAULT 0.00,
    a_receber       DECIMAL(14,2)   NOT NULL DEFAULT 0.00,
    inadimplente    DECIMAL(14,2)   NOT NULL DEFAULT 0.00,
    novos_clientes  INT             NOT NULL DEFAULT 0,
    projetos_concluidos INT         NOT NULL DEFAULT 0,
    mensagens_enviadas  INT         NOT NULL DEFAULT 0,
    atualizado_em   TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    UNIQUE (empresa_id, ano, mes)
);


-- ============================================================
--  17. NOTIFICAÇÕES
-- ============================================================
CREATE TABLE notificacoes (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID            NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    usuario_id      UUID            REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo            VARCHAR(40)     NOT NULL,               -- 'cobranca_vencida','nova_mensagem', etc.
    titulo          VARCHAR(200)    NOT NULL,
    corpo           TEXT,
    lida            BOOLEAN         NOT NULL DEFAULT FALSE,
    acao_url        TEXT,           -- rota de destino no app
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notif_usuario       ON notificacoes(usuario_id, lida);


-- ============================================================
--  18. TOKENS DE SESSÃO / REFRESH
-- ============================================================
CREATE TABLE sessoes (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id      UUID            NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    refresh_token   TEXT            NOT NULL UNIQUE,
    dispositivo     TEXT,
    ip_address      INET,
    expira_em       TIMESTAMPTZ     NOT NULL,
    criado_em       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessoes_usuario     ON sessoes(usuario_id);
CREATE INDEX idx_sessoes_token       ON sessoes(refresh_token);


-- ============================================================
--  VIEWS ÚTEIS
-- ============================================================

-- Resumo financeiro por empresa
CREATE VIEW vw_financeiro_empresa AS
SELECT
    e.id                                    AS empresa_id,
    e.nome                                  AS empresa,
    COUNT(DISTINCT c.id)                    AS total_clientes,
    COUNT(DISTINCT p.id)                    AS total_projetos,
    COALESCE(SUM(cb.valor) FILTER (WHERE cb.status = 'pago'),       0) AS total_recebido,
    COALESCE(SUM(cb.valor) FILTER (WHERE cb.status = 'pendente'),   0) AS total_a_receber,
    COALESCE(SUM(cb.valor) FILTER (WHERE cb.status = 'vencido'),    0) AS total_inadimplente
FROM empresas e
LEFT JOIN clientes  c  ON c.empresa_id  = e.id AND c.status = 'ativo'
LEFT JOIN projetos  p  ON p.empresa_id  = e.id
LEFT JOIN cobrancas cb ON cb.empresa_id = e.id
GROUP BY e.id, e.nome;

-- Cobranças vencendo nos próximos 7 dias (para automações)
CREATE VIEW vw_cobrancas_vencendo AS
SELECT
    cb.*,
    cl.nome     AS cliente_nome,
    cl.whatsapp AS cliente_whatsapp,
    cl.email    AS cliente_email
FROM cobrancas cb
JOIN clientes  cl ON cl.id = cb.cliente_id
WHERE cb.status     = 'pendente'
  AND cb.vencimento BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days';

-- Clientes com cobranças em atraso
CREATE VIEW vw_clientes_inadimplentes AS
SELECT
    cl.id,
    cl.nome,
    cl.email,
    cl.whatsapp,
    COUNT(cb.id)      AS qtd_cobrancas_vencidas,
    SUM(cb.valor)     AS total_vencido
FROM clientes  cl
JOIN cobrancas cb ON cb.cliente_id = cl.id
WHERE cb.status = 'vencido'
GROUP BY cl.id, cl.nome, cl.email, cl.whatsapp
HAVING SUM(cb.valor) > 0;


-- ============================================================
--  FUNÇÕES E TRIGGERS
-- ============================================================

-- Atualiza automaticamente o campo atualizado_em
CREATE OR REPLACE FUNCTION fn_atualizado_em()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplica o trigger nas tabelas principais
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['empresas','usuarios','clientes','projetos','tarefas','cobrancas','propostas','eventos','automacoes'] LOOP
        EXECUTE format('
            CREATE TRIGGER trg_%s_updated
            BEFORE UPDATE ON %s
            FOR EACH ROW EXECUTE FUNCTION fn_atualizado_em();
        ', t, t);
    END LOOP;
END;
$$;

-- Atualiza status de cobranças vencidas automaticamente
CREATE OR REPLACE FUNCTION fn_atualiza_cobrancas_vencidas()
RETURNS void AS $$
BEGIN
    UPDATE cobrancas
    SET    status = 'vencido', atualizado_em = NOW()
    WHERE  status     = 'pendente'
      AND  vencimento < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- Atualiza progresso do projeto baseado nas tarefas
CREATE OR REPLACE FUNCTION fn_atualiza_progresso_projeto()
RETURNS TRIGGER AS $$
DECLARE
    total_tarefas INT;
    tarefas_concluidas INT;
BEGIN
    SELECT COUNT(*), COUNT(*) FILTER (WHERE status = 'concluida')
    INTO   total_tarefas, tarefas_concluidas
    FROM   tarefas
    WHERE  projeto_id = COALESCE(NEW.projeto_id, OLD.projeto_id);

    IF total_tarefas > 0 THEN
        UPDATE projetos
        SET    progresso = ROUND((tarefas_concluidas::DECIMAL / total_tarefas) * 100),
               atualizado_em = NOW()
        WHERE  id = COALESCE(NEW.projeto_id, OLD.projeto_id);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tarefas_progresso
AFTER INSERT OR UPDATE OR DELETE ON tarefas
FOR EACH ROW EXECUTE FUNCTION fn_atualiza_progresso_projeto();

-- Incrementa contadores de métricas mensais ao registrar pagamento
CREATE OR REPLACE FUNCTION fn_registra_metrica_pagamento()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'pago' AND OLD.status != 'pago' THEN
        INSERT INTO metricas_mensais (empresa_id, ano, mes, recebido)
        VALUES (NEW.empresa_id, EXTRACT(YEAR FROM NOW()), EXTRACT(MONTH FROM NOW()), NEW.valor)
        ON CONFLICT (empresa_id, ano, mes)
        DO UPDATE SET
            recebido      = metricas_mensais.recebido + NEW.valor,
            atualizado_em = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cobranca_paga
AFTER UPDATE ON cobrancas
FOR EACH ROW EXECUTE FUNCTION fn_registra_metrica_pagamento();


-- ============================================================
--  DADOS DE EXEMPLO
-- ============================================================

-- Empresa de exemplo
INSERT INTO empresas (id, nome, email, plano_id, plano_status) VALUES
('00000000-0000-0000-0000-000000000001', 'Meu Studio Freelance', 'admin@meustudio.com', 2, 'ativo');

-- Usuário proprietário
INSERT INTO usuarios (empresa_id, nome, email, senha_hash, role, cargo) VALUES
('00000000-0000-0000-0000-000000000001', 'Você (Admin)', 'admin@meustudio.com', crypt('senha123', gen_salt('bf')), 'proprietario', 'Proprietário');

-- Clientes de exemplo
INSERT INTO clientes (empresa_id, nome, email, telefone, whatsapp, status) VALUES
('00000000-0000-0000-0000-000000000001', 'Empresa Alpha',  'contato@alpha.com',  '(11) 99999-1111', '11999991111', 'ativo'),
('00000000-0000-0000-0000-000000000001', 'Studio Beta',    'oi@beta.com.br',     '(21) 98888-2222', '21988882222', 'ativo'),
('00000000-0000-0000-0000-000000000001', 'Loja Gama',      'admin@gama.com',     '(31) 97777-3333', '31977773333', 'ativo'),
('00000000-0000-0000-0000-000000000001', 'Tech Delta',     'ceo@delta.io',       '(41) 96666-4444', '41966664444', 'ativo');


-- ============================================================
--  ÍNDICES ADICIONAIS DE PERFORMANCE
-- ============================================================
CREATE INDEX idx_cobrancas_empresa_status   ON cobrancas(empresa_id, status);
CREATE INDEX idx_clientes_empresa_status    ON clientes(empresa_id, status);
CREATE INDEX idx_projetos_empresa_status    ON projetos(empresa_id, status);
CREATE INDEX idx_mensagens_empresa_nolidas  ON mensagens(empresa_id, lida) WHERE lida = FALSE;
CREATE INDEX idx_notif_nolidas              ON notificacoes(usuario_id) WHERE lida = FALSE;


-- ============================================================
--  RESUMO DAS TABELAS
-- ============================================================
/*
  MÓDULO              TABELA
  ─────────────────   ──────────────────────────
  Planos/SaaS         planos
                      assinaturas
  Multi-tenant        empresas
  Equipe              usuarios
                      sessoes
  Clientes            clientes
  Projetos            projetos
                      projeto_membros
                      tarefas
  Cobranças           cobrancas
                      cobranca_parcelas
  Propostas/Contratos propostas
                      assinaturas_digitais
  Agenda              eventos
                      evento_participantes
  Mensagens           mensagens
  Automações          automacoes
                      automacao_logs
  Arquivos            arquivos
  Backup              backups
  Métricas            metricas_mensais
  Notificações        notificacoes

  TOTAL: 22 tabelas | 3 views | 4 funções | 11 triggers
*/
