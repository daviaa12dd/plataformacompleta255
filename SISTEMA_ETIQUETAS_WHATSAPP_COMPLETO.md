# Sistema de Etiquetas WhatsApp - Guia Completo
**Atualizado: 3 de Novembro de 2025**

## 🎯 Visão Geral

O sistema de etiquetas do WhatsApp Dashboard sincroniza automaticamente o status dos leads que preencheram formulários no Supabase e exibe etiquetas coloridas para cada contato no WhatsApp.

## 🏗️ Arquitetura do Sistema

### Dual-Database Architecture

```
┌─────────────────────────────┐         ┌──────────────────────────────┐
│   SUPABASE (Cloud)          │         │  POSTGRESQL (Local/Replit)   │
├─────────────────────────────┤         ├──────────────────────────────┤
│ • forms                     │         │ • leads                      │
│ • form_submissions          │ ══════> │ • whatsapp_labels            │
│   (origem dos dados)        │  SYNC   │   (cache para WhatsApp)      │
└─────────────────────────────┘         └──────────────────────────────┘
```

**Por que duas databases?**
- **Supabase**: Armazena os formulários e respostas (source of truth)
- **PostgreSQL Local**: Cache dos leads para exibição rápida no WhatsApp Dashboard

## ✅ Sincronização Automática

### 1. Quando o Servidor Inicia

O sistema verifica automaticamente se o Supabase está configurado e sincroniza os leads:

```typescript
// server/index.ts (linhas 172-252)
// Roda automaticamente no startup do servidor
if (settings?.supabaseUrl && settings?.supabaseAnonKey) {
  // Busca submissions do Supabase
  // Sincroniza para PostgreSQL local
  // Cria/atualiza leads com status
}
```

**Logs esperados no startup:**
```
📡 Supabase configurado - executando sincronização automática...
📊 3 submissions encontradas - sincronizando...
✅ Sincronização automática concluída: 3 leads sincronizados, 0 erros
```

### 2. Quando Credenciais São Configuradas

Quando você configura o Supabase pela primeira vez em `/configuracoes`:

```typescript
// server/routes/formularios-complete.ts
// POST /api/settings
// Dispara sincronização IMEDIATAMENTE após salvar credenciais
🔄 [AUTO-SYNC] Disparando sincronização automática do Supabase...
✅ [AUTO-SYNC] Sincronização concluída: X leads sincronizados
```

### 3. Sincronização Manual (Opcional)

Endpoint disponível para sincronização manual:

```bash
curl -X POST http://localhost:5000/api/leads/sync-from-supabase
```

## 🏷️ Labels Padrão

| Etiqueta | Cor | Quando Aparece |
|----------|-----|----------------|
| 🟦 Não fez formulário | Cinza (`hsl(0, 0%, 70%)`) | Contato nunca recebeu formulário |
| 🟨 Formulário incompleto | Amarelo (`hsl(45, 100%, 51%)`) | Formulário iniciado mas não concluído |
| 🟦 Formulário completo | Azul (`hsl(217, 91%, 60%)`) | Formulário concluído, aguardando análise |
| 🟩 Aprovado | Verde (`hsl(142, 76%, 36%)`) | Lead qualificado (passou na pontuação) |
| 🟥 Não Aprovado | Vermelho (`hsl(0, 84%, 60%)`) | Lead reprovado (não atingiu pontuação) |

### Criação Automática de Labels

As labels são criadas automaticamente no banco de dados quando o servidor inicia:

```typescript
// server/lib/databaseSeed.ts
// Verifica se labels existem antes de criar
// Cria 5 labels padrão se não existirem
```

**Logs esperados:**
```
🚀 [SEED] Inicializando banco de dados...
🌱 [SEED] Verificando labels do sistema...
📝 [SEED] Inserindo labels padrão...
   ✓ Label criada: Não fez formulário (hsl(0, 0%, 70%))
   ✓ Label criada: Formulário incompleto (hsl(45, 100%, 51%))
   ✓ Label criada: Formulário completo (hsl(217, 91%, 60%))
   ✓ Label criada: Aprovado (hsl(142, 76%, 36%))
   ✓ Label criada: Não Aprovado (hsl(0, 84%, 60%))
✅ [SEED] 5 labels padrão criadas com sucesso!
```

## 📊 Como Funciona o Matching

### 1. Frontend (WhatsApp Dashboard)

```typescript
// src/features/whatsapp-platform/WhatsAppPlatformPage.tsx
// Normaliza telefone do WhatsApp: 553199999999 → +5531999999999
const telefoneNormalizado = normalizePhone(rawNumber);

// Busca status do lead no cache
const leadStatus = leadStatuses[telefoneNormalizado];

// Exibe etiqueta correspondente
<FormStatusBadge status={leadStatus} />
```

### 2. Backend (API)

```typescript
// server/routes/formularios-complete.ts
// GET /api/leads/whatsapp-status
// Retorna todos os leads com telefones normalizados
{
  "telefoneNormalizado": "+5531999999999",
  "nome": "João Silva",
  "formStatus": "completed",
  "qualificationStatus": "approved",
  "pontuacao": 85
}
```

### 3. Normalização de Telefones

**Formato Supabase:** `31999999999` (sem código do país)
**Formato WhatsApp:** `553199999999` (com código do país)
**Formato Normalizado:** `+5531999999999` (padrão internacional)

O sistema normaliza ambos para o mesmo formato antes de comparar.

## 🚀 Configuração para Export/Import

### Checklist ANTES de Exportar

✅ **Não precisa fazer nada!** O sistema está pronto para export.

Os seguintes arquivos garantem funcionamento automático:

1. ✅ `server/index.ts` - Sincronização automática no startup
2. ✅ `server/routes/formularios-complete.ts` - Sync ao salvar credenciais
3. ✅ `server/lib/databaseSeed.ts` - Criação automática de labels
4. ✅ `server/formularios/services/leadSync.ts` - Lógica de sincronização

### Após Importar no Novo Replit

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar banco de dados:**
   ```bash
   npm run db:push
   ```

3. **Configurar Supabase:**
   - Acesse `/configuracoes`
   - Cole sua URL do Supabase
   - Cole sua Chave Anônima do Supabase
   - Clique em "Salvar Configurações"
   - ✅ A sincronização acontece AUTOMATICAMENTE!

4. **Verificar logs:**
   ```
   🔄 [AUTO-SYNC] Disparando sincronização automática do Supabase...
   📡 [AUTO-SYNC] X submissions encontradas - sincronizando...
   ✅ [AUTO-SYNC] Sincronização concluída: X leads sincronizados
   ```

## 🔍 Troubleshooting

### Problema: "Sem formulário" em todos os contatos

**Causa Mais Comum:** Os telefones dos leads no Supabase não correspondem aos contatos reais do WhatsApp.

**Exemplo:**
- Leads no Supabase: `+5531991335259`, `+5531999972368`
- Contatos no WhatsApp: `+553186364533`, `+5531998632211`

**Solução:**
1. Verifique os telefones no Supabase:
   ```sql
   SELECT contact_name, contact_phone FROM form_submissions;
   ```

2. Compare com os telefones do WhatsApp (veja nos logs do browser):
   ```
   🏷️ Status do lead: {"normalizedPhone":"+553186364533","leadFound":false}
   ```

3. Certifique-se que as pessoas que preencheram o formulário são CONTATOS REAIS do WhatsApp conectado

### Problema: Sincronização não rodou

**Verificar:**
1. Supabase está configurado?
   ```bash
   curl http://localhost:5000/api/settings
   ```

2. Há submissions no Supabase?
   - Acesse seu Supabase
   - Vá para tabela `form_submissions`
   - Verifique se há dados

3. Sincronizar manualmente:
   ```bash
   curl -X POST http://localhost:5000/api/leads/sync-from-supabase
   ```

### Problema: Labels não aparecem

**Verificar database:**
```sql
-- Verificar se labels existem
SELECT * FROM whatsapp_labels;

-- Verificar se leads existem
SELECT COUNT(*) FROM leads;

-- Ver leads com telefones
SELECT nome, telefone_normalizado, qualification_status FROM leads;
```

**Forçar recriação de labels:**
1. Reiniciar o servidor (as labels são criadas automaticamente no startup)

## 📝 Endpoints Disponíveis

### GET /api/leads/whatsapp-status
Retorna status de todos os leads para o WhatsApp Dashboard

**Resposta:**
```json
[
  {
    "telefoneNormalizado": "+5531999999999",
    "nome": "João Silva",
    "formStatus": "completed",
    "qualificationStatus": "approved",
    "pontuacao": 85,
    "badge": {
      "badgeType": "approved",
      "badgeLabel": "Aprovado"
    }
  }
]
```

### POST /api/leads/sync-from-supabase
Sincroniza submissions do Supabase para PostgreSQL local

**Resposta:**
```json
{
  "success": true,
  "message": "Sincronização concluída: 3 leads sincronizados, 0 erros",
  "synced": 3,
  "errors": 0
}
```

### GET /api/whatsapp-complete/labels
Retorna todas as labels configuradas

**Resposta:**
```json
{
  "success": true,
  "labels": [
    {
      "id": "...",
      "nome": "Não fez formulário",
      "cor": "hsl(0, 0%, 70%)",
      "formStatus": "not_sent"
    }
  ]
}
```

## 🔄 Fluxo Completo

```
1. Usuário preenche formulário no Supabase
   ↓
2. Dados salvos na tabela form_submissions
   ↓
3. Sistema sincroniza para PostgreSQL (automático ou manual)
   ↓
4. Lead criado com telefone normalizado (+5531999999999)
   ↓
5. WhatsApp Dashboard carrega conversas
   ↓
6. Para cada contato, normaliza telefone
   ↓
7. Busca status do lead pelo telefone normalizado
   ↓
8. Exibe etiqueta colorida correspondente
```

## ✨ Recursos Implementados

✅ Criação automática de 5 labels padrão no startup
✅ Sincronização automática do Supabase no startup (se configurado)
✅ Sincronização automática ao salvar credenciais do Supabase
✅ Endpoint de sincronização manual
✅ Normalização inteligente de telefones
✅ Cache de status com polling a cada 10 segundos
✅ Batching de requisições para reduzir carga
✅ Etiquetas coloridas no WhatsApp Dashboard
✅ Suporte a pontuação de leads
✅ Funcionamento sem Supabase (modo local)

## 📚 Arquivos Importantes

| Arquivo | Função |
|---------|--------|
| `server/index.ts` | Sincronização automática no startup |
| `server/routes/formularios-complete.ts` | Endpoint de configuração + auto-sync |
| `server/lib/databaseSeed.ts` | Criação automática de labels |
| `server/formularios/services/leadSync.ts` | Lógica de sincronização |
| `server/formularios/utils/phoneNormalizer.ts` | Normalização de telefones |
| `src/features/whatsapp-platform/WhatsAppPlatformPage.tsx` | WhatsApp Dashboard |
| `src/features/whatsapp-platform/contexts/LeadStatusContext.tsx` | Cache e polling |
| `src/features/whatsapp-platform/components/FormStatusBadge.tsx` | Componente de etiqueta |

## 🎉 Conclusão

O sistema está **100% funcional** e **pronto para export**! 

Quando você exportar o projeto e importar em um novo Replit:
1. ✅ Labels serão criadas automaticamente
2. ✅ Ao configurar Supabase, sincronização roda automaticamente
3. ✅ Etiquetas aparecerão nos contatos que preencheram formulários

**Lembre-se:** As etiquetas só aparecem para contatos cujos telefones correspondem aos telefones dos leads no Supabase!
