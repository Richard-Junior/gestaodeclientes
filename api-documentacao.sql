-- ============================================================
--  GESTÃO DE CLIENTES — Documentação Completa das APIs REST
--  Base URL: https://api.gestaodeclientes.com/v1
--  Auth: Bearer Token (JWT)
-- ============================================================

/*
════════════════════════════════════════════════════════════════
  AUTENTICAÇÃO
════════════════════════════════════════════════════════════════

POST   /auth/cadastro              → Criar nova conta
POST   /auth/login                 → Login (retorna JWT + refresh token)
POST   /auth/logout                → Encerrar sessão
POST   /auth/refresh               → Renovar access token
POST   /auth/recuperar-senha       → Enviar e-mail de recuperação
POST   /auth/resetar-senha         → Redefinir senha com token
POST   /auth/verificar-email       → Confirmar e-mail (token)
GET    /auth/me                    → Dados do usuário logado
PUT    /auth/me                    → Atualizar perfil
PUT    /auth/me/senha              → Alterar senha

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /auth/cadastro
  Body:
  {
    "nome": "Ana Lima",
    "email": "ana@studio.com",
    "senha": "MinhaS3nha!",
    "aceite_termos": true
  }

  Resposta 201:
  {
    "ok": true,
    "mensagem": "Conta criada! Verifique seu e-mail.",
    "usuario": { "id": "uuid", "nome": "Ana Lima", "email": "ana@studio.com", "role": "usuario" }
  }

  EXEMPLO — POST /auth/login
  Body:
  { "email": "ana@studio.com", "senha": "MinhaS3nha!" }

  Resposta 200:
  {
    "access_token": "eyJhbGci...",
    "refresh_token": "rt_abc123...",
    "expira_em": 3600,
    "usuario": { "id": "uuid", "nome": "Ana Lima", "role": "usuario", "plano": "Premium" }
  }


════════════════════════════════════════════════════════════════
  USUÁRIOS (Admin)
════════════════════════════════════════════════════════════════

GET    /admin/usuarios             → Listar todos (paginado)
GET    /admin/usuarios/:id         → Buscar por ID
PUT    /admin/usuarios/:id         → Editar usuário
DELETE /admin/usuarios/:id         → Remover usuário
POST   /admin/usuarios/:id/bloquear    → Bloquear acesso
POST   /admin/usuarios/:id/desbloquear → Desbloquear acesso
GET    /admin/usuarios/:id/logs    → Histórico de ações

Query params: ?page=1&limit=20&status=ativo&plano=premium&busca=ana

────────────────────────────────────────────────────────────────
  EXEMPLO — GET /admin/usuarios?page=1&limit=20

  Headers: Authorization: Bearer <admin_token>

  Resposta 200:
  {
    "total": 142,
    "pagina": 1,
    "por_pagina": 20,
    "dados": [
      {
        "id": "uuid",
        "nome": "Ana Lima",
        "email": "ana@studio.com",
        "role": "usuario",
        "plano": "Premium",
        "status": "ativo",
        "criado_em": "2026-01-15",
        "ultimo_acesso": "2026-05-16T09:14:00Z"
      }
    ]
  }


════════════════════════════════════════════════════════════════
  CLIENTES
════════════════════════════════════════════════════════════════

GET    /clientes                   → Listar clientes da empresa
POST   /clientes                   → Criar cliente
GET    /clientes/:id               → Buscar cliente
PUT    /clientes/:id               → Editar cliente
DELETE /clientes/:id               → Remover cliente
GET    /clientes/:id/projetos      → Projetos do cliente
GET    /clientes/:id/cobrancas     → Cobranças do cliente
GET    /clientes/:id/mensagens     → Histórico de mensagens
GET    /clientes/:id/arquivos      → Arquivos do cliente
POST   /clientes/:id/portal-token  → Gerar novo token do portal

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /clientes
  Body:
  {
    "nome": "Empresa Alpha",
    "email": "contato@alpha.com",
    "telefone": "(11) 99999-1111",
    "whatsapp": "11999991111",
    "tipo": "pessoa_juridica",
    "cnpj": "12.345.678/0001-90"
  }

  Resposta 201:
  {
    "ok": true,
    "cliente": {
      "id": "uuid",
      "nome": "Empresa Alpha",
      "status": "ativo",
      "portal_token": "uuid-portal",
      "portal_url": "https://portal.gestaodeclientes.com/c/uuid-portal"
    }
  }


════════════════════════════════════════════════════════════════
  PROJETOS
════════════════════════════════════════════════════════════════

GET    /projetos                   → Listar projetos
POST   /projetos                   → Criar projeto
GET    /projetos/:id               → Buscar projeto
PUT    /projetos/:id               → Editar projeto
DELETE /projetos/:id               → Remover projeto
GET    /projetos/:id/tarefas       → Tarefas do projeto
POST   /projetos/:id/tarefas       → Criar tarefa
PUT    /projetos/:id/tarefas/:tid  → Editar tarefa
DELETE /projetos/:id/tarefas/:tid  → Remover tarefa
POST   /projetos/:id/membros       → Adicionar membro
DELETE /projetos/:id/membros/:uid  → Remover membro

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /projetos
  Body:
  {
    "cliente_id": "uuid-cliente",
    "nome": "Site institucional",
    "descricao": "Desenvolvimento completo do site",
    "valor_total": 5000.00,
    "inicio_em": "2026-06-01",
    "prazo_em": "2026-07-31"
  }

  Resposta 201:
  {
    "ok": true,
    "projeto": { "id": "uuid", "nome": "Site institucional", "progresso": 0, "status": "em_andamento" }
  }

  EXEMPLO — PUT /projetos/:id/tarefas/:tid
  Body: { "status": "concluida" }
  → Automaticamente recalcula o progresso do projeto


════════════════════════════════════════════════════════════════
  COBRANÇAS
════════════════════════════════════════════════════════════════

GET    /cobrancas                  → Listar cobranças
POST   /cobrancas                  → Criar cobrança
GET    /cobrancas/:id              → Buscar cobrança
PUT    /cobrancas/:id              → Editar cobrança
DELETE /cobrancas/:id              → Cancelar cobrança
POST   /cobrancas/:id/pagar        → Marcar como paga manualmente
POST   /cobrancas/:id/enviar       → Enviar cobrança ao cliente (WhatsApp/email)
POST   /cobrancas/:id/link         → Gerar link de pagamento
GET    /cobrancas/:id/parcelas     → Listar parcelas

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /cobrancas
  Body:
  {
    "cliente_id": "uuid",
    "projeto_id": "uuid",
    "descricao": "Desenvolvimento — Parcela 1/3",
    "valor": 1666.67,
    "vencimento": "2026-06-15",
    "automatica": true,
    "forma_pagamento": "pix",
    "gateway": "mercadopago"
  }

  Resposta 201:
  {
    "ok": true,
    "cobranca": {
      "id": "uuid",
      "link_pagamento": "https://mpago.la/abc123",
      "pix_copia_cola": "00020126580014...",
      "qr_code_url": "https://api.../qrcode.png"
    }
  }


════════════════════════════════════════════════════════════════
  PROPOSTAS E CONTRATOS
════════════════════════════════════════════════════════════════

GET    /propostas                  → Listar propostas
POST   /propostas                  → Criar proposta
GET    /propostas/:id              → Buscar proposta
PUT    /propostas/:id              → Editar proposta
DELETE /propostas/:id              → Remover proposta
POST   /propostas/:id/enviar       → Enviar ao cliente
POST   /propostas/:id/pdf          → Gerar PDF
POST   /propostas/:id/assinar      → Solicitar assinatura digital
GET    /propostas/:id/status       → Verificar status de assinatura

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /propostas/:id/pdf
  Resposta 200:
  { "pdf_url": "https://storage.../proposta_uuid.pdf" }

  EXEMPLO — POST /propostas/:id/assinar
  Body: { "signatarios": ["cliente@email.com", "voce@email.com"] }
  Resposta 200:
  { "ok": true, "link_assinatura": "https://sign.gestaodeclientes.com/s/token" }


════════════════════════════════════════════════════════════════
  MENSAGENS (WhatsApp + E-mail)
════════════════════════════════════════════════════════════════

GET    /mensagens                  → Listar mensagens (todas)
GET    /mensagens/:clienteId       → Histórico com cliente
POST   /mensagens/enviar           → Enviar mensagem
PUT    /mensagens/:id/lida         → Marcar como lida
DELETE /mensagens/:id              → Remover mensagem

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /mensagens/enviar
  Body:
  {
    "cliente_id": "uuid",
    "canal": "whatsapp",
    "conteudo": "Olá! Sua fatura de R$1.800 vence em 3 dias. Link: https://mpago.la/abc"
  }

  Resposta 200:
  { "ok": true, "mensagem_id": "uuid", "enviado_em": "2026-05-16T10:30:00Z" }


════════════════════════════════════════════════════════════════
  AUTOMAÇÕES
════════════════════════════════════════════════════════════════

GET    /automacoes                 → Listar automações
POST   /automacoes                 → Criar automação
PUT    /automacoes/:id             → Editar automação
DELETE /automacoes/:id             → Remover automação
POST   /automacoes/:id/ativar      → Ativar
POST   /automacoes/:id/pausar      → Pausar
GET    /automacoes/:id/logs        → Histórico de execuções

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /automacoes
  Body:
  {
    "nome": "Lembrete de vencimento",
    "tipo": "lembrete_vencimento",
    "canal": "whatsapp",
    "gatilho": { "evento": "vencimento", "dias_antes": 3 },
    "template": "Olá {{nome_cliente}}, sua fatura de {{valor}} vence em {{dias}} dias. Pague aqui: {{link}}"
  }


════════════════════════════════════════════════════════════════
  AGENDA / EVENTOS
════════════════════════════════════════════════════════════════

GET    /eventos                    → Listar eventos (+ filtro por data)
POST   /eventos                    → Criar evento
GET    /eventos/:id                → Buscar evento
PUT    /eventos/:id                → Editar evento
DELETE /eventos/:id                → Remover evento

Query: ?inicio=2026-05-01&fim=2026-05-31&tipo=reuniao


════════════════════════════════════════════════════════════════
  ARQUIVOS
════════════════════════════════════════════════════════════════

GET    /arquivos                   → Listar arquivos
POST   /arquivos/upload            → Upload de arquivo (multipart/form-data)
GET    /arquivos/:id               → Metadados do arquivo
GET    /arquivos/:id/download      → Download
DELETE /arquivos/:id               → Remover arquivo


════════════════════════════════════════════════════════════════
  PLANOS E ASSINATURAS (SaaS)
════════════════════════════════════════════════════════════════

GET    /planos                     → Listar planos disponíveis
GET    /assinatura                 → Assinatura atual do usuário
POST   /assinatura/assinar         → Assinar plano
POST   /assinatura/upgrade         → Fazer upgrade de plano
POST   /assinatura/downgrade       → Fazer downgrade
POST   /assinatura/cancelar        → Cancelar assinatura
GET    /assinatura/faturas         → Histórico de faturas

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /assinatura/assinar
  Body:
  {
    "plano_id": 2,
    "ciclo": "mensal",
    "gateway": "stripe",
    "forma_pagamento": "cartao",
    "token_cartao": "tok_visa_abc123"
  }

  Resposta 200:
  {
    "ok": true,
    "assinatura": {
      "id": "uuid",
      "plano": "Premium",
      "status": "ativo",
      "proximo_vencimento": "2026-06-16",
      "valor": 19.99
    }
  }


════════════════════════════════════════════════════════════════
  WEBHOOKS — Gateways de Pagamento
════════════════════════════════════════════════════════════════

POST   /webhooks/stripe            → Eventos do Stripe
POST   /webhooks/mercadopago       → Eventos do Mercado Pago
POST   /webhooks/asaas             → Eventos do Asaas

────────────────────────────────────────────────────────────────
  Eventos tratados automaticamente:
  - payment.succeeded    → Marcar cobrança como paga
  - payment.failed       → Notificar e reagendar cobrança
  - subscription.renewed → Renovar assinatura
  - subscription.cancelled → Suspender acesso
  - subscription.past_due  → Bloquear e enviar lembrete


════════════════════════════════════════════════════════════════
  IA — Geração Inteligente
════════════════════════════════════════════════════════════════

POST   /ia/proposta                → Gerar proposta com IA
POST   /ia/mensagem                → Gerar mensagem com IA
POST   /ia/tarefas                 → Organizar tarefas com IA
POST   /ia/responder               → Sugerir resposta a mensagem de cliente

────────────────────────────────────────────────────────────────
  EXEMPLO — POST /ia/proposta
  Body:
  {
    "descricao": "Site institucional para escritório de advocacia com 5 páginas e blog",
    "cliente_id": "uuid",
    "referencia_valor": 3500
  }

  Resposta 200:
  {
    "proposta_gerada": "# Proposta Comercial\n\n**Cliente:** Escritório...",
    "tokens_usados": 450
  }


════════════════════════════════════════════════════════════════
  MÉTRICAS E RELATÓRIOS
════════════════════════════════════════════════════════════════

GET    /metricas/resumo            → Dashboard principal
GET    /metricas/faturamento       → Faturamento por período
GET    /metricas/clientes          → Métricas de clientes
GET    /metricas/cobrancas         → Análise de cobranças
GET    /metricas/projetos          → Status dos projetos
GET    /relatorios/pdf             → Exportar relatório em PDF

Query: ?inicio=2026-01-01&fim=2026-05-31


════════════════════════════════════════════════════════════════
  ADMIN — Controle do SaaS
════════════════════════════════════════════════════════════════

GET    /admin/overview             → Métricas globais do SaaS
GET    /admin/usuarios             → Todos os usuários
GET    /admin/assinaturas          → Todas as assinaturas
GET    /admin/faturamento          → Faturamento total
POST   /admin/planos               → Criar novo plano
PUT    /admin/planos/:id           → Editar plano
POST   /admin/config/gateways      → Config. de gateways
GET    /admin/logs                 → Logs do sistema
POST   /admin/manutencao           → Ligar/desligar manutenção
GET    /admin/backups              → Listar backups
POST   /admin/backups              → Gerar backup manual


════════════════════════════════════════════════════════════════
  PORTAL DO CLIENTE (sem autenticação JWT — usa token)
════════════════════════════════════════════════════════════════

GET    /portal/:token              → Dados do cliente no portal
GET    /portal/:token/projetos     → Projetos e progresso
GET    /portal/:token/cobrancas    → Cobranças e links de pagamento
GET    /portal/:token/arquivos     → Arquivos compartilhados
GET    /portal/:token/propostas    → Propostas para aprovação
POST   /portal/:token/aprovar/:pid → Aprovar proposta
POST   /portal/:token/assinar/:pid → Assinar contrato digitalmente


════════════════════════════════════════════════════════════════
  CÓDIGOS DE STATUS HTTP
════════════════════════════════════════════════════════════════

200 OK              → Sucesso
201 Created         → Recurso criado
204 No Content      → Deletado com sucesso
400 Bad Request     → Dados inválidos
401 Unauthorized    → Token ausente ou expirado
403 Forbidden       → Sem permissão (role insuficiente)
404 Not Found       → Recurso não encontrado
409 Conflict        → E-mail já cadastrado, etc.
422 Unprocessable   → Erro de validação dos campos
429 Too Many Req.   → Rate limit atingido
500 Internal Error  → Erro interno do servidor
503 Maintenance     → Sistema em manutenção


════════════════════════════════════════════════════════════════
  PADRÃO DE RESPOSTA DE ERRO
════════════════════════════════════════════════════════════════

{
  "ok": false,
  "erro": "CLIENTE_NAO_ENCONTRADO",
  "mensagem": "Nenhum cliente com o ID informado foi encontrado.",
  "campo": null,
  "status": 404
}


════════════════════════════════════════════════════════════════
  AUTENTICAÇÃO — HEADERS OBRIGATÓRIOS
════════════════════════════════════════════════════════════════

Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
X-Empresa-ID: uuid-da-empresa          (multi-tenant)
Accept-Language: pt-BR


════════════════════════════════════════════════════════════════
  RATE LIMITING
════════════════════════════════════════════════════════════════

Plano Gratuito:   100  req/hora
Plano Premium:    1000 req/hora
Plano Agência:    5000 req/hora
Admin:            Sem limite

Headers de resposta:
  X-RateLimit-Limit: 1000
  X-RateLimit-Remaining: 847
  X-RateLimit-Reset: 1716891600


════════════════════════════════════════════════════════════════
  RESUMO — TOTAL DE ENDPOINTS
════════════════════════════════════════════════════════════════

  Módulo              Endpoints
  ──────────────────  ─────────
  Autenticação        10
  Usuários (Admin)    7
  Clientes            10
  Projetos + Tarefas  11
  Cobranças           9
  Propostas           8
  Mensagens           5
  Automações          7
  Agenda              5
  Arquivos            5
  Planos/Assinaturas  7
  Webhooks            3
  IA                  4
  Métricas            6
  Admin               11
  Portal do Cliente   7

  TOTAL               120 endpoints
*/
