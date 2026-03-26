# CLAUDE.md — TR/Edital Manager (v2)
# Prefeitura de São José dos Campos — Depto. Planejamento, Compras e Licitações
# Atualizado após análise do protótipo prototipo_tr_v6_kimi

---

## 🎯 O que é esse sistema

Interface web para gerenciar o ciclo de vida completo de **Termos de Referência (TR)**
e **Editais de Licitação**: criar → preencher cláusulas → revisar → aprovar → gerar `.docx` → assinar via Signiflow.

Substitui o fluxo atual: Word manual → impressão → assinatura física → escaneamento.

---

## 🏗️ Arquitetura de pastas

```
projeto_akita/
├── CLAUDE.md
├── backend/
│   ├── main.py                     ← FastAPI entry point
│   ├── routers/
│   │   ├── documents.py            ← CRUD de TRs e Editais
│   │   ├── templates.py            ← Modelos de cláusulas por tipo
│   │   └── signing.py              ← Integração Signiflow
│   ├── services/
│   │   ├── document_service.py     ← Lógica de negócio dos documentos
│   │   ├── template_service.py     ← Lógica dos modelos de cláusulas
│   │   ├── docx_service.py         ← Geração do .docx final
│   │   ├── workflow_service.py     ← Transições de status e histórico
│   │   └── signiflow_service.py    ← Adaptação do script existente
│   ├── storage/
│   │   ├── documents/              ← JSON de cada TR/Edital
│   │   └── templates/              ← JSON dos modelos de cláusulas
│   └── tests/
│       ├── test_templates.py
│       ├── test_documents.py
│       ├── test_workflow.py
│       ├── test_docx.py
│       └── test_signing.py
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.tsx
    │   │   ├── DocumentList.tsx
    │   │   ├── DocumentForm.tsx     ← Formulário com abas de cláusulas
    │   │   └── DocumentPreview.tsx  ← Pré-visualização antes de gerar .docx
    │   ├── components/
    │   │   ├── Sidebar.tsx
    │   │   ├── StatusBadge.tsx
    │   │   ├── ClausulaTab.tsx
    │   │   ├── SubitemContainer.tsx
    │   │   ├── ItemTable.tsx        ← Tabela dinâmica de itens/materiais
    │   │   ├── WorkflowButtons.tsx  ← Salvar / Enviar / Aprovar / Reprovar
    │   │   └── HistoricoModal.tsx
    │   ├── services/
    │   │   └── api.ts
    │   └── types/
    │       └── index.ts
    └── tests/
```

---

## 🧱 Stack

| Camada       | Tecnologia              |
|--------------|-------------------------|
| Frontend     | React 18 + TypeScript   |
| Build        | Vite 5                  |
| Backend      | Python 3.11 + FastAPI   |
| Persistência | JSON files (local)      |
| Geração docx | python-docx             |
| Assinatura   | Signiflow API (existente)|
| Testes back  | pytest + httpx          |
| Testes front | Vitest + Testing Library|

---

## 📐 Modelo de dados principal

### TipoDocumento
```
TR_LICITACAO | TR_COMPRA_DIRETA | EDITAL
```

### StatusDocumento (workflow)
```
RASCUNHO → ENVIADO_ANALISE → APROVADO
                           ↘ REPROVADO → CORRECAO → ENVIADO_ANALISE (loop)
```

### Clausula (estrutura fixa por tipo de documento)
```json
{
  "numero": 1,
  "titulo": "Do Objeto",
  "subitens": [
    {
      "id": "uuid",
      "numero": "1.1",
      "titulo": "Definição do Objeto",
      "campos": [
        { "tipo": "textarea", "label": "Descrição", "valor": "..." }
      ],
      "consideracao": {
        "requer_correcao": false,
        "texto": ""
      }
    }
  ]
}
```

### Document (TR ou Edital)
```json
{
  "id": "uuid",
  "numero": 245,
  "ano": 2026,
  "tipo": "TR_LICITACAO",
  "status": "RASCUNHO",
  "secretaria": "020-SGAF",
  "unidade_orcamentaria": "string",
  "objeto": "string",
  "justificativa": "string",
  "valor_estimado": "string",
  "clausulas": [ ... ],
  "historico": [
    {
      "versao": 1,
      "status": "RASCUNHO",
      "usuario": "771197-ANDRE MAIA MARTINS",
      "data_hora": "ISO datetime"
    }
  ],
  "signiflow_envelope_id": null,
  "criado_por": "string",
  "criado_em": "ISO datetime",
  "atualizado_em": "ISO datetime"
}
```

---

## 🔄 Regras de workflow (NUNCA violar)

1. **Só RASCUNHO e CORRECAO** podem ser editados pelo requisitante.
2. **Só ENVIADO_ANALISE** pode ser aprovado ou reprovado pelo analista.
3. **Só APROVADO** pode gerar `.docx` e ser enviado ao Signiflow.
4. **Toda transição** registra uma entrada no `historico[]` com versão, status, usuário e timestamp.
5. **Reprovar** obrigatoriamente exige pelo menos um subitem com `requer_correcao: true`.

---

## 📐 Cláusulas padrão — TR_LICITACAO (9 cláusulas)

| # | Título                                  | Campos principais                       |
|---|-----------------------------------------|-----------------------------------------|
| 1 | Do Objeto                               | textarea descrição + tabela de itens    |
| 2 | Da Justificativa                        | textarea                                |
| 3 | Dos Requisitos da Contratação           | textarea + tabela requisitos técnicos   |
| 4 | Do Modelo de Execução do Objeto         | textarea + tabela insumos + locais      |
| 5 | Do Modelo de Gestão do Contrato         | textarea local/recebimento/garantia     |
| 6 | Critérios de Medição e Pagamento        | textarea                                |
| 7 | Critérios de Seleção do Fornecedor      | select modalidade + textarea habilitação|
| 8 | Da Estimativa do Valor da Contratação   | select (público/sigiloso)               |
| 9 | Dos Recursos Orçamentários              | select recurso + input dotação          |

---

## 🎨 Design system (extraído do protótipo)

Reusar **100%** a identidade visual do protótipo no React:

```css
/* Cores principais */
--primary: #0078d4;
--primary-dark: #005a9e;
--sidebar-bg: #003d6b;
--sidebar-submenu: #002a4a;
--accent: #00d4ff;

/* Status badges */
--status-rascunho:       amarelo  (#fff3cd / #856404)
--status-enviado:        azul     (#cce5ff / #004085)
--status-aprovado:       verde    (#d4edda / #155724)
--status-reprovado:      vermelho (#f8d7da / #721c24)
--status-correcao:       ciano    (#d1ecf1 / #0c5460)
```

Estrutura visual:
- Header fixo 50px com gradiente azul
- Sidebar fixa 250px esquerda com fundo `#003d6b`
- Main content com `margin-left: 250px`
- Cards de stat com cores variadas
- Tabs de cláusulas com `border-bottom: 3px solid #0078d4` no ativo
- Subitens com `border-left: 3px solid #0078d4`

---

## ✅ Regras de TDD

- Escrever o teste antes da implementação — sem exceção.
- Um teste = um comportamento.
- Nomes: `test_transicao_status_aprovado_para_reprovado_nao_permitida`
- Signiflow: sempre mockar, nunca chamar API real.
- Meta: >80% de cobertura nos services.

---

## 🚫 O que NÃO fazer

- Não criar lógica de negócio em routers ou componentes React.
- Não colocar credenciais no código — usar `.env`.
- Não usar `any` em TypeScript.
- Não commitar sem testes passando.
- Não misturar geração `.docx` com envio Signiflow.
- Não criar arquivo com mais de 300 linhas — refatorar se chegar lá.
- Não permitir edição de documento que não está em RASCUNHO ou CORRECAO.
- Não gerar `.docx` de documento que não está APROVADO.

---

## 🔌 Integração Signiflow

- Adaptar script existente → `services/signiflow_service.py`
- Expor apenas: `enviar_para_assinatura(doc_path, destinatarios)` e `verificar_status(envelope_id)`
- Credenciais via `.env`: `SIGNIFLOW_API_URL`, `SIGNIFLOW_API_KEY`

---

## 📦 Padrão de commits

```
feat: adiciona transição de status ENVIADO_ANALISE → APROVADO
test: cobre workflow de reprovação sem considerações
fix: corrige geração de número sequencial de TR
refactor: extrai lógica de cláusulas para template_service
```

---

## 🗺️ Roadmap MVP

### Fase 1 — Documentos (backend)
- [ ] CRUD de TRs com cláusulas estruturadas
- [ ] Workflow de status com histórico
- [ ] Templates de cláusulas por tipo (TR_LICITACAO, TR_COMPRA_DIRETA)

### Fase 2 — Interface (frontend React)
- [ ] Dashboard com alertas (TRs pendentes, para analisar, para corrigir)
- [ ] Lista de TRs com filtros
- [ ] Formulário com abas de cláusulas + subitens dinâmicos
- [ ] Botões de workflow (Salvar / Enviar / Aprovar / Reprovar)
- [ ] Histórico de versões modal
- [ ] Pré-visualização do documento

### Fase 3 — Geração e Assinatura
- [ ] Geração de `.docx` (python-docx)
- [ ] Integração Signiflow
- [ ] Download do arquivo

### Backlog (fora do MVP)
- Editais (estrutura semelhante, tipo diferente)
- Autenticação de usuários
- Escalar para outros departamentos
- Integração ADMC

---

*Este arquivo é a fonte da verdade. Toda decisão arquitetural relevante deve ser registrada aqui.*