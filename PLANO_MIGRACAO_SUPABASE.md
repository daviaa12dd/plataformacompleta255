# 📋 Plano de Migração - Conexões Supabase

## 🎯 Objetivo
Consolidar 6 caminhos de conexão Supabase em uma arquitetura limpa e funcional.

---

## 📊 CATÁLOGO DE IMPORTS

### 1. Arquivos usando `server/lib/supabase.ts`
- **server/routes/dashboard.ts**
  - Imports: `supabase`, `testSupabaseConnection`, `DashboardCompleteV5`
  - Uso: Cliente global para buscar dados do dashboard

### 2. Arquivos usando `server/lib/dynamicSupabase.ts` (MULTI-TENANT)
- **server/lib/clientMonitor.ts**
  - Imports: `getDashboardDataFromSupabase`, `getDynamicSupabaseClient`
  
- **server/routes/clients.ts**
  - Imports: `getDynamicSupabaseClient`
  
- **server/routes/connections.ts**
  - Imports: `testDynamicSupabaseConnection`
  
- **server/routes/credentials.ts**
  - Imports: `clearSupabaseClientCache`, `testDynamicSupabaseConnection`
  
- **server/routes/dashboard.ts**
  - Imports: `testDynamicSupabaseConnection`, `getDashboardDataFromSupabase`, `getDynamicSupabaseClient`
  
- **server/routes/workspace.ts**
  - Imports: `getDynamicSupabaseClient`

### 3. Arquivos usando `server/supabase-client.ts`
- **server/routes/billing.ts**
  - Imports: `fetchSupabaseFiles`
  - Uso: Buscar arquivos do Supabase

---

## 🔍 ANÁLISE DE LÓGICA ÚNICA

### `server/lib/dynamicSupabase.ts` - MULTI-TENANT ⚠️
**Funcionalidades importantes:**
1. **Cache por clientId**: Mantém clientes Supabase diferentes para cada cliente
2. **Credenciais por cliente**: Cada cliente tem suas próprias credenciais Supabase
3. **Segurança**: Não usa fallback compartilhado para evitar vazamento de dados

**Exports:**
- `getDynamicSupabaseClient(clientId)` - Cria cliente Supabase por cliente
- `testDynamicSupabaseConnection(clientId)` - Testa conexão por cliente
- `getDashboardDataFromSupabase(clientId, tenantId)` - Busca dados do dashboard
- `clearSupabaseClientCache(clientId)` - Limpa cache específico

**Problema identificado:**
- Depende de `getSupabaseCredentials(clientId)` de `credentialsManager.ts`
- Usa lógica multi-tenant diferente da abordagem consolidada
- **CONFLITO**: Duas abordagens de multi-tenant:
  1. `dynamicSupabase.ts` - credenciais por clientId
  2. `supabaseOwner.ts` - credenciais de owner + credenciais de cliente

### `server/supabase-client.ts` - CRIPTOGRAFIA ❌
**Funcionalidades:**
- Busca credenciais da tabela `supabaseConfig` (que NÃO EXISTE)
- Descriptografa credenciais usando `credentialsManager`
- `fetchSupabaseFiles()` - Helper para buscar arquivos

**Problema:**
- Tabela `supabaseConfig` não existe no schema
- Sistema de criptografia desnecessário

### `server/lib/supabase.ts` - ENV VARS ❌
**Funcionalidades:**
- Usa variáveis de ambiente `REACT_APP_SUPABASE_URL` e `REACT_APP_SUPABASE_ANON_KEY`
- Exporta `DashboardCompleteV5` interface
- `testSupabaseConnection()` - Testa conexão

**Problemas:**
- Variáveis de ambiente não configuradas
- Nome `REACT_APP_*` é incorreto (para frontend, não backend)

---

## 🏗️ ARQUITETURA PROPOSTA

### Cenário 1: Sistema Single-Tenant (1 cliente)
```
server/lib/supabaseClient.ts (consolidado)
├── getSupabaseClient() - Busca de appSettings
└── clearSupabaseCache() - Limpa cache

REMOVER:
- server/lib/dynamicSupabase.ts
- server/config/supabaseOwner.ts
- server/supabase-client.ts
- server/lib/supabase.ts
```

### Cenário 2: Sistema Multi-Tenant (múltiplos clientes) ✅ RECOMENDADO
```
server/lib/supabaseClient.ts (consolidado)
├── getSupabaseClient() - Cliente default (appSettings)
└── clearSupabaseCache()

server/lib/multiTenantSupabase.ts (NOVO - migrar de dynamicSupabase.ts)
├── getClientSupabaseClient(clientId) - Cliente por clientId
├── testClientSupabaseConnection(clientId)
├── getClientDashboardData(clientId, tenantId)
└── clearClientSupabaseCache(clientId)

server/config/supabaseOwner.ts (RENOMEAR ENV VARS)
├── supabaseOwner - Cliente do owner (service key)
└── createClientSupabase() - Helper para criar clientes

REMOVER:
- server/lib/dynamicSupabase.ts (migrar para multiTenantSupabase.ts)
- server/supabase-client.ts
- server/lib/supabase.ts
```

---

## 📝 PLANO DE EXECUÇÃO

### FASE 1: Entender Arquitetura Multi-Tenant ✅

**Questões para resolver:**
1. ✅ O sistema é multi-tenant? **SIM** - Existem múltiplos clientes
2. ✅ Cada cliente tem credenciais Supabase próprias? **SIM** - `credentialsManager.ts`
3. ✅ Como funciona `supabaseOwner.ts`? Para autenticação centralizada
4. ✅ Qual a diferença entre:
   - `appSettings.supabaseUrl` - Credenciais do sistema/formulários
   - `credentialsManager.getSupabaseCredentials(clientId)` - Credenciais por cliente
   - `supabaseOwner` - Credenciais do owner/admin

### FASE 2: Preservar Lógica Multi-Tenant

**2.1. Criar `server/lib/multiTenantSupabase.ts`**
```typescript
// Migrar lógica de dynamicSupabase.ts para cá
// Renomear funções para clareza:
// - getDynamicSupabaseClient → getClientSupabaseClient
// - testDynamicSupabaseConnection → testClientSupabaseConnection
// - getDashboardDataFromSupabase → getClientDashboardData
// - clearSupabaseClientCache → clearClientSupabaseCache
```

**2.2. Manter `server/config/supabaseOwner.ts`**
- Renomear variáveis de ambiente:
  - `SUPABASE_OWNER_URL` (sem fallback)
  - `SUPABASE_OWNER_SERVICE_KEY` (sem fallback)
- Remover fallbacks para `REACT_APP_*`

### FASE 3: Migrar Consumidores

**3.1. Atualizar `server/routes/dashboard.ts`**
```typescript
// ANTES:
import { supabase } from '../lib/supabase';
import { getDynamicSupabaseClient } from '../lib/dynamicSupabase';

// DEPOIS:
import { getSupabaseClient } from '../lib/supabaseClient';
import { getClientSupabaseClient } from '../lib/multiTenantSupabase';
```

**3.2. Atualizar `server/routes/billing.ts`**
```typescript
// ANTES:
import { fetchSupabaseFiles } from '../supabase-client';

// DEPOIS:
import { getSupabaseClient } from '../lib/supabaseClient';
// Recriar fetchSupabaseFiles como helper local
```

**3.3. Atualizar demais rotas**
- `server/routes/clients.ts`
- `server/routes/connections.ts`
- `server/routes/credentials.ts`
- `server/routes/workspace.ts`
- `server/lib/clientMonitor.ts`

### FASE 4: Criar Helpers Específicos

**4.1. `server/helpers/supabaseFiles.ts`**
```typescript
import { getSupabaseClient } from '../lib/supabaseClient';

export async function fetchSupabaseFiles() {
  const client = await getSupabaseClient();
  
  if (!client) {
    return { success: false, error: 'Cliente Supabase não configurado', data: [] };
  }

  try {
    const { data, error } = await client
      .from('files')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [], error: null };
  } catch (error: any) {
    return { success: false, error: error.message, data: [] };
  }
}
```

### FASE 5: Remover Arquivos Obsoletos

**Deletar:**
- `server/supabase-client.ts`
- `server/lib/supabase.ts`
- `server/lib/dynamicSupabase.ts` (após migrar para multiTenantSupabase.ts)

### FASE 6: Testes

**Testar endpoints:**
1. ✅ `/api/billing` - fetchSupabaseFiles
2. ✅ `/api/dashboard` - getDashboardData
3. ✅ `/api/clients` - getClientSupabaseClient
4. ✅ `/api/connections` - testConnection
5. ✅ `/api/credentials` - clearCache
6. ✅ `/api/workspace` - getClientSupabaseClient

**Validar:**
- Cache funciona corretamente
- Fallback para PostgreSQL funciona
- Multi-tenant não vaza dados entre clientes
- Configuração via `/configuracoes` funciona

---

## 🎯 RESULTADO FINAL

### Arquitetura Limpa
```
server/lib/supabaseClient.ts           # Cliente default (appSettings)
server/lib/multiTenantSupabase.ts      # Clientes por clientId
server/config/supabaseOwner.ts         # Cliente owner (admin)
server/helpers/supabaseFiles.ts        # Helpers específicos
```

### Fluxo de Uso
```
1. Sistema default/formulários → getSupabaseClient()
2. Dashboard de cliente específico → getClientSupabaseClient(clientId)
3. Autenticação/admin → supabaseOwner
4. Buscar arquivos → fetchSupabaseFiles()
```

---

**Criado em:** 02 de Novembro de 2025  
**Status:** 🟡 EM PROGRESSO - Aguardando execução
