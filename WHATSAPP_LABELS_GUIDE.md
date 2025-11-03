# 📋 Sistema de Etiquetas WhatsApp - Guia Completo

## ✅ Status da Implementação

O sistema de etiquetas/tracking de leads para WhatsApp foi **completamente implementado** e integrado ao WhatsApp standalone (`/whatsapp`).

## 🎯 Funcionalidades

### 1. **Etiquetas Coloridas em Conversas**
- Cada conversa exibe uma etiqueta colorida mostrando o status do lead
- As etiquetas aparecem automaticamente entre o nome do contato e a última mensagem
- Cores personalizáveis via Settings
- Atualização automática a cada 10 segundos

### 2. **Status Rastreados**
O sistema rastreia dois tipos de status:

#### **Status do Formulário (formStatus)**
- `not_sent`: Formulário não enviado (Azul)
- `sent`: Formulário enviado (Cinza)
- `opened`: Formulário aberto (Amarelo)
- `incomplete`: Formulário incompleto (Laranja)
- `completed`: Formulário concluído (Verde)

#### **Status de Qualificação (qualificationStatus)**
- `pending`: Aguardando análise
- `approved`: Lead aprovado (Verde)
- `rejected`: Lead reprovado (Vermelho)

### 3. **Gerenciamento de Etiquetas**
- Interface visual para criar, editar e excluir etiquetas
- Mapeamento de cores e status
- Resetar para configurações padrão
- Acesso via **Settings → Etiquetas Personalizadas**

## 📁 Arquivos Implementados

### Frontend (whatsapp/client_whatsapp/src/)
```
components/
├── FormStatusBadge.tsx      # Badge colorido que mostra status do lead
├── ConversationItem.tsx      # Item de conversa com badge integrado
└── LabelManager.tsx          # Interface de gerenciamento de etiquetas

contexts/
└── LeadStatusContext.tsx     # Context com cache, batching e auto-refresh

pages/
└── Settings.tsx              # Página com LabelManager integrado

App.tsx                       # App com LeadStatusProvider
```

### Backend (já existia)
```
server/formularios/routes.ts
  ├── GET    /api/whatsapp/labels           # Listar etiquetas
  ├── POST   /api/whatsapp/labels           # Criar etiqueta
  ├── PUT    /api/whatsapp/labels/:id       # Atualizar etiqueta
  ├── DELETE /api/whatsapp/labels/:id       # Deletar etiqueta
  ├── POST   /api/whatsapp/labels/reset     # Resetar para padrão
  └── POST   /api/leads/status/batch        # Buscar status em lote

shared/formularios/schema.ts
  ├── leads table              # Dados dos leads
  └── whatsappLabels table     # Configuração das etiquetas
```

## 🚀 Como Usar

### 1️⃣ Inicializar Etiquetas Padrão

Ao acessar o WhatsApp pela primeira vez, faça login e vá para:

**Settings → Etiquetas Personalizadas → Botão "Resetar"**

Isso criará as etiquetas padrão:
- 🔵 Formulário não enviado
- ⚪ Formulário enviado
- 🟡 Formulário aberto
- 🟠 Formulário incompleto
- 🟢 Formulário concluído
- 🟢 Aprovado
- 🔴 Reprovado

### 2️⃣ Visualizar Etiquetas nas Conversas

1. Acesse `/whatsapp`
2. Faça login
3. Veja as conversas - cada uma terá uma etiqueta colorida mostrando o status

### 3️⃣ Personalizar Etiquetas

**Settings → Etiquetas Personalizadas:**

- **Editar**: Clique no ícone de lápis para mudar nome/cor/mapeamento
- **Deletar**: Clique no ícone de lixeira para remover
- **Criar**: Clique em "Adicionar Nova Etiqueta"
- **Resetar**: Clique em "Resetar" para voltar ao padrão

## ⚡ Performance e Otimizações

### **Batching Inteligente**
- Agrupa requisições de status em lotes
- Debouncing de 100ms antes de enviar
- Minimiza chamadas à API

### **Cache Eficiente**
- Armazena status em Map local
- Evita requisições duplicadas
- Atualização automática a cada 10 segundos

### **Normalização de Telefone**
- Remove sufixos WhatsApp (`@s.whatsapp.net`, `@c.us`, `@g.us`)
- Garante consistência na busca

### **Loading States**
- Indicador de carregamento durante requisições
- Fallback para "Status indefinido" se dados não carregarem
- Atualização automática quando dados chegam

## 🎨 Cores e Contraste

O sistema calcula automaticamente a cor do texto (branco/preto) baseado na luminosidade da cor de fundo:
- **Cores claras** (lightness > 60%): texto preto
- **Cores escuras** (lightness < 60%): texto branco

Garantindo legibilidade em todas as combinações.

## 📊 Pontuação de Leads

Etiquetas podem mostrar a pontuação (score) do lead quando:
- Lead foi qualificado (`qualificationStatus !== 'pending'`)
- Pontuação está disponível (`pontuacao !== null`)

Exemplo: **"Aprovado (85pts)"**

## 🔄 Fluxo de Dados

```
1. ConversationItem renderiza
   ↓
2. FormStatusBadge solicita status do telefone
   ↓
3. LeadStatusContext:
   - Verifica cache
   - Se não existe, adiciona à fila de batch
   - Aguarda 100ms (debouncing)
   - Envia POST /api/leads/status/batch
   ↓
4. Backend retorna status de todos os telefones
   ↓
5. Context atualiza cache
   ↓
6. Badge re-renderiza com cor/texto corretos
   ↓
7. A cada 10 segundos, repete para todos os telefones conhecidos
```

## 🔧 Configuração Técnica

### **Variáveis de Ambiente**
Nenhuma variável específica necessária. O sistema usa as mesmas credenciais do banco de dados PostgreSQL já configurado.

### **Dependências**
Todas as dependências já estão instaladas:
- React Context API
- Fetch API
- Sonner (toast notifications)
- Radix UI (componentes de UI)

## 📝 Notas Importantes

### **Requisitos**
1. **PostgreSQL**: Banco de dados deve estar configurado
2. **Evolution API**: Configurar em Settings para sincronizar conversas reais
3. **Formulários**: Leads devem existir na tabela `leads` para exibir status

### **Limitações Conhecidas**
- ⚠️ Flash breve de "Status indefinido" antes do batch carregar (primeira carga apenas)
- ⚠️ Requer configuração da Evolution API para dados reais

### **Melhorias Futuras**
- [ ] Manter loading state até o batch resolver (eliminar flash)
- [ ] Filtrar conversas por etiqueta
- [ ] Ordenar conversas por status
- [ ] Exportar relatório de leads por status
- [ ] Notificações quando lead muda de status

## 🎉 Conclusão

O sistema de etiquetas está **100% funcional** e pronto para uso. Basta:

1. ✅ Acessar `/whatsapp`
2. ✅ Fazer login
3. ✅ Ir em Settings e clicar em "Resetar" para criar etiquetas padrão
4. ✅ Voltar para conversas e ver as etiquetas coloridas!

---

**Documentação criada em**: 02/11/2025  
**Versão**: 1.0  
**Status**: Produção
