# 🏷️ Configuração do Sistema de Etiquetas WhatsApp

Este documento explica como configurar o sistema de etiquetas do WhatsApp para que funcione automaticamente em qualquer exportação do projeto.

## 📋 O que foi implementado

### 1. **Inicialização Automática do Banco de Dados**
- **Arquivo**: `server/lib/databaseSeed.ts`
- **Função**: Insere automaticamente as 5 labels padrão no banco de dados
- **Quando roda**: Automaticamente no startup do servidor
- **Labels padrão**:
  1. **Não fez formulário** (Cinza) - `formStatus: not_sent`
  2. **Formulário incompleto** (Amarelo) - `formStatus: incomplete`
  3. **Formulário completo** (Azul) - `formStatus: completed` + `qualificationStatus: pending`
  4. **Aprovado** (Verde) - `formStatus: completed` + `qualificationStatus: approved`
  5. **Não Aprovado** (Vermelho) - `formStatus: completed` + `qualificationStatus: rejected`

### 2. **Sistema de Sincronização com Supabase**
- **Sincronização automática**: Ao iniciar o servidor, busca dados de `form_submissions` do Supabase
- **Polling em tempo real**: Frontend atualiza status a cada 10 segundos
- **Cache inteligente**: Batching de requisições para otimizar performance

### 3. **Endpoints da API**
- `GET /api/whatsapp-complete/labels` - Retorna todas as labels
- `POST /api/leads/status/batch` - Busca status de múltiplos leads (batch)
- `GET /api/leads/whatsapp-status` - Retorna status de todos os leads

## 🚀 Como configurar para funcionar

### Passo 1: Configure o Supabase (Obrigatório)

Para que as etiquetas funcionem, você precisa ter seus dados de formulários no Supabase.

1. **Acesse as Configurações**:
   - Vá para `/configuracoes` no seu app
   - Role até a seção "Supabase"

2. **Preencha as credenciais**:
   - **Supabase URL**: URL do seu projeto Supabase
   - **Supabase Anon Key**: Chave pública do projeto
   - **Bucket**: Nome do bucket (padrão: `receipts`)

3. **Salve as configurações**

### Passo 2: Estrutura do Supabase

Certifique-se de que sua tabela `form_submissions` no Supabase tem os seguintes campos:

```sql
CREATE TABLE form_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID NOT NULL,
  contact_phone TEXT NOT NULL,  -- Telefone do lead (formato: +5531999999999)
  contact_name TEXT,
  contact_email TEXT,
  total_score INTEGER,          -- Pontuação total do formulário
  passed BOOLEAN,               -- Se passou ou não
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Passo 3: Formato do Telefone

**IMPORTANTE**: Os telefones devem estar no formato internacional:

✅ **Correto**: `+5531999999999` (código do país + DDD + número)
❌ **Errado**: `31999999999` ou `(31) 99999-9999`

O sistema normaliza automaticamente os telefones do WhatsApp para corresponder com os do Supabase.

## 🔄 Como funciona a sincronização

### No Startup do Servidor

1. **Inicialização do banco** (`databaseSeed.ts`):
   - Verifica se as labels existem
   - Se não existirem, insere as 5 labels padrão
   - Logs: `🌱 [SEED] Verificando labels do sistema...`

2. **Sincronização com Supabase** (se configurado):
   - Busca todas as `form_submissions` do Supabase
   - Cria ou atualiza leads na tabela local `leads`
   - Normaliza telefones para formato +55XXYYYYYYYY
   - Define status baseado na pontuação:
     - `approved`: Se `passed = true`
     - `rejected`: Se `passed = false`
     - `pending`: Se ainda não foi avaliado

### Em Tempo Real (Frontend)

1. **LeadStatusContext** (`src/features/whatsapp-platform/contexts/LeadStatusContext.tsx`):
   - Carrega labels de `/api/whatsapp-complete/labels`
   - Faz polling a cada 10 segundos de `/api/leads/status/batch`
   - Mantém cache local para performance

2. **WhatsAppPlatformPage** (`src/features/whatsapp-platform/WhatsAppPlatformPage.tsx`):
   - Carrega conversas do WhatsApp via Evolution API
   - Para cada conversa, normaliza o telefone
   - Busca o lead correspondente no banco
   - Exibe a etiqueta correta baseada no status

3. **FormStatusBadge** (`src/features/whatsapp-platform/components/FormStatusBadge.tsx`):
   - Renderiza a etiqueta colorida
   - Mostra pontuação quando disponível
   - Atualiza em tempo real conforme status muda

## 🎯 Fluxo Completo

```
┌─────────────────────────────────────────────────────────────┐
│  1. Lead preenche formulário no Supabase                    │
│     - Telefone: +5531999999999                              │
│     - Pontuação: 85                                         │
│     - Passou: true                                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Servidor sincroniza no startup ou via polling          │
│     - Busca form_submissions do Supabase                    │
│     - Cria/atualiza lead local                             │
│     - Status: formStatus=completed, qualificationStatus=    │
│       approved                                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  3. WhatsApp Dashboard carrega conversas                   │
│     - Evolution API retorna conversa: 5531999999999@s...   │
│     - Normaliza telefone: +5531999999999                   │
│     - Busca lead no banco                                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  4. FormStatusBadge exibe etiqueta                         │
│     - Busca label correspondente (approved)                 │
│     - Exibe: "Aprovado (85pts)" em verde                   │
└─────────────────────────────────────────────────────────────┘
```

## 🔍 Debug e Logs

### Verificar se labels foram criadas

Quando o servidor inicia, você deve ver:

```
🌱 [SEED] Verificando labels do sistema...
📝 [SEED] Inserindo labels padrão...
   ✓ Label criada: Não fez formulário (hsl(0, 0%, 70%))
   ✓ Label criada: Formulário incompleto (hsl(45, 100%, 51%))
   ✓ Label criada: Formulário completo (hsl(217, 91%, 60%))
   ✓ Label criada: Aprovado (hsl(142, 76%, 36%))
   ✓ Label criada: Não Aprovado (hsl(0, 84%, 60%))
✅ [SEED] 5 labels padrão criadas com sucesso!
```

### Verificar sincronização do Supabase

```
🔄 Verificando sincronização automática do Supabase...
📡 Supabase configurado - executando sincronização automática...
📡 Buscando submissions do Supabase...
📊 15 submissions encontradas - sincronizando...
✅ Sincronização automática concluída: 15 leads sincronizados, 0 erros
```

### Verificar polling no frontend

No console do navegador:

```
🔄 [Polling] Leads atualizados: 15 leads
✅ [LeadStatusContext] Labels carregadas: 5
📦 [LeadStatusContext] Processando batch de 10 telefones
✅ [LeadStatusContext] Batch processado com sucesso
```

## ⚙️ Personalização

### Adicionar novas labels

Edite `server/lib/databaseSeed.ts` e adicione à array `DEFAULT_LABELS`:

```typescript
{
  nome: "Em análise",
  cor: "hsl(270, 100%, 70%)", // Roxo
  formStatus: "completed",
  qualificationStatus: "under_review",
  ordem: 6,
  ativo: true,
}
```

### Alterar cores das labels existentes

As cores usam formato HSL (Hue, Saturation, Lightness):

- **Cinza**: `hsl(0, 0%, 70%)`
- **Amarelo**: `hsl(45, 100%, 51%)`
- **Azul**: `hsl(217, 91%, 60%)`
- **Verde**: `hsl(142, 76%, 36%)`
- **Vermelho**: `hsl(0, 84%, 60%)`

## 🐛 Solução de Problemas

### Labels não aparecem

1. **Verifique os logs do servidor**: Procure por `[SEED]`
2. **Teste o endpoint**: `curl http://localhost:5000/api/whatsapp-complete/labels`
3. **Verifique o banco**: As labels devem estar na tabela `whatsapp_labels`

### Etiquetas sempre "Status indefinido"

1. **Supabase não configurado**: Configure em `/configuracoes`
2. **Telefones não correspondem**: Verifique se os telefones estão no formato `+5531999999999`
3. **Sem dados no Supabase**: Verifique se há registros em `form_submissions`

### Sincronização não funciona

1. **Credenciais incorretas**: Verifique URL e chave do Supabase
2. **Tabela não existe**: Crie a tabela `form_submissions` no Supabase
3. **Permissões RLS**: Desative RLS ou configure políticas corretas

## 📝 Checklist de Configuração

- [ ] Banco de dados PostgreSQL criado (automático no Replit)
- [ ] Schema aplicado via `npm run db:push`
- [ ] Servidor iniciado (labels inseridas automaticamente)
- [ ] Supabase configurado em `/configuracoes`
- [ ] Tabela `form_submissions` criada no Supabase
- [ ] Telefones no formato internacional (+5531999999999)
- [ ] Evolution API configurada (para WhatsApp)
- [ ] WhatsApp conectado e conversas visíveis

## ✅ Resultado Final

Quando tudo estiver configurado corretamente:

1. ✅ Labels aparecerão automaticamente no WhatsApp Dashboard
2. ✅ Cores corretas baseadas no status (cinza, amarelo, azul, verde, vermelho)
3. ✅ Pontuação exibida quando disponível (ex: "Aprovado (85pts)")
4. ✅ Atualização em tempo real a cada 10 segundos
5. ✅ Sincronização automática no startup do servidor

---

**Última atualização**: Novembro 2025
**Sistema**: ExecutiveAI Pro - WhatsApp Platform
