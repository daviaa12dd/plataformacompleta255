# ExecutiveAI Pro - Business Management Platform

## Overview
ExecutiveAI Pro (Nexus Intelligence) is a comprehensive SaaS business management platform designed to centralize and optimize various business operations. It provides AI-powered tools for client management, calendar synchronization, billing, workspace collaboration, and WhatsApp Business integration. The platform aims to offer a complete solution for businesses to manage their operations efficiently, enhance client interactions, and drive growth.

## User Preferences
- Default user configured: daviemericko@gmail.com
- Authentication: Multi-tenant with JWT and optional biometric support
- Fallback: Uses mock data when external services (Supabase, Pluggy, etc.) are not configured

## System Architecture
The platform utilizes a modern full-stack architecture with a React 18 + TypeScript frontend and an Express.js + TypeScript backend.

**UI/UX Decisions:**
- **Premium UI:** Features a dark theme with glassmorphism effects and golden accents for a sophisticated look.
- **Responsive Design:** Auto-detection for desktop vs. mobile platforms via a `usePlatform()` hook.
- **PWA Features:** Installable as a Progressive Web App with offline support and push notifications.

**Technical Implementations:**
- **Frontend:** Built with Vite for fast development and optimized builds, Tailwind CSS for styling, Radix UI for accessible components, TanStack Query for data fetching, Wouter for routing, and Zustand for state management.
- **Backend:** Express.js server with PostgreSQL as the database, managed by Drizzle ORM. Implements JWT authentication and supports multi-tenancy. Includes background job queues.
- **Workspace:** A Notion-style editor supporting pages, databases, and multiple views.
- **Billing:** Open Banking integration for financial operations.
- **File Management:** Supports receipt uploads with automatic OCR processing.
- **WhatsApp Integration:** Client messaging and lead management with colored status badges on conversation items, intelligent batching, caching, and auto-refresh for lead status.
- **Forms Platform:** A complete form builder with scoring and lead synchronization capabilities.
- **Authentication:** Supports JWT and biometric authentication (Face ID/Touch ID on mobile).

**System Design Choices:**
- **Code Structure:** Organized into `src/` for frontend, `server/` for backend, and `shared/` for common types and schemas.
- **Development Workflow:** Configured for automatic execution in Replit, with integrated frontend and backend on port 5000 and hot module reloading.
- **Cache Strategy:** Employs an in-memory cache when a Redis instance is not configured.
- **Service Monitoring:** Includes built-in limit monitoring for free-tier external services.

## External Dependencies
- **PostgreSQL:** Primary database (provided by Replit), managed via Drizzle ORM.
- **Supabase:** Optional - Used for workspace storage and form submissions. Falls back to localStorage if not configured.
- **Google Calendar API:** Optional - For automatic event synchronization.
- **Evolution API:** Optional - For WhatsApp Business integration, client messaging, and lead management.
- **Pluggy.ai:** Optional - For Open Banking integration with 200+ Brazilian banks.
- **N8N:** Optional - Used for automation and OCR processing of uploaded receipts.
- **Sentry:** Optional - For application monitoring.
- **Resend:** Optional - For email services.
- **Firebase/Web Push:** Optional - For push notifications.
- **Redis:** Optional - For caching. Falls back to in-memory cache if not configured.

## Replit Environment Setup

### Current Setup Status (Updated: November 3, 2025)
✅ **Database:** PostgreSQL database provisioned and schema pushed
✅ **Dependencies:** All npm packages installed (874 packages)
✅ **Frontend:** Vite development server running on port 5000 with HMR
✅ **Backend:** Express server integrated with Vite, proxying API requests from `/api` to backend
✅ **Workflow:** "Dev Server" configured and running successfully on port 5000
✅ **Deployment:** Configured for VM deployment with build and production start commands
✅ **Import Setup:** Completed successfully - Application is fully functional
✅ **WhatsApp Labels:** Sistema de etiquetas 100% funcional e pronto para exports

### Development
- **Port:** 5000 (frontend + backend integrated)
- **Start command:** `npm run dev` (runs `start.sh`)
- **Environment variables:** Uses `start.sh` to set default credentials for development
- **Hot reload:** Vite HMR enabled with Replit domain support

### Production
- **Build:** `npm run build` (Vite production build)
- **Start:** `npm run start` (NODE_ENV=production, serves static files from `dist/`)
- **Deployment type:** VM (persistent server recommended for background jobs and queues)

### Required Environment Variables
The application works with defaults but can be configured with these optional secrets:
- `JWT_SECRET` - For production JWT signing (defaults to dev key with warning)
- `SESSION_SECRET` - For session management (defaults to dev secret)
- `REACT_APP_SUPABASE_URL` - Supabase project URL (optional)
- `REACT_APP_SUPABASE_ANON_KEY` - Supabase anonymous key (optional)
- `PLUGGY_CLIENT_ID` - Pluggy.ai client ID (optional)
- `PLUGGY_CLIENT_SECRET` - Pluggy.ai client secret (optional)

See `SECRETS_TEMPLATE.env` for full list and instructions.

## WhatsApp Label System - Sincronização e Configuração

### Sistema de Etiquetas (November 3, 2025) ✅ IMPLEMENTADO E PRONTO PARA EXPORT
O sistema de etiquetas do WhatsApp Dashboard foi configurado e sincronizado com sucesso para mostrar o status de leads que preencheram formulários no Supabase.

**Arquitetura Dual-Database:**
- **Supabase**: Armazena `forms` e `form_submissions` (onde os formulários são preenchidos)
- **PostgreSQL Local**: Armazena `leads` e `whatsapp_labels` (cache para WhatsApp Dashboard)
- **Sincronização Automática**: 
  - ✅ Roda automaticamente no startup do servidor (se Supabase estiver configurado)
  - ✅ Roda automaticamente ao salvar credenciais do Supabase em `/configuracoes`
  - ✅ Disponível manualmente via `POST /api/leads/sync-from-supabase`

**Componentes do Sistema:**

1. **Database Seed** (`server/lib/databaseSeed.ts`) ✅
   - Cria automaticamente 5 labels padrão no startup
   - Verifica se labels já existem antes de criar
   - Implementado como serviço singleton para evitar duplicação

2. **FormStatusBadge** (`src/features/whatsapp-platform/components/FormStatusBadge.tsx`)
   - Renderiza etiquetas coloridas baseadas no status do lead
   - Integra com LeadStatusContext para carregar labels
   - Suporta 5 status diferentes com cores personalizadas
   - Mostra pontuação quando disponível

3. **LeadStatusContext** (`src/features/whatsapp-platform/contexts/LeadStatusContext.tsx`)
   - Gerencia cache de status de leads
   - Faz polling a cada 10 segundos para atualizar status em tempo real
   - Carrega labels do endpoint `/api/whatsapp-complete/labels`
   - Implementa batching para reduzir chamadas à API

4. **WhatsApp Dashboard** (`src/features/whatsapp-platform/WhatsAppPlatformPage.tsx`)
   - Lista conversas com etiquetas de status
   - Sincroniza automaticamente status de formulários
   - Normaliza telefones para correspondência com banco de dados
   - Atualiza etiquetas em tempo real quando status muda

5. **Lead Sync Service** (`server/formularios/services/leadSync.ts`) ✅ CORRIGIDO
   - Sincroniza submissions do Supabase para PostgreSQL local
   - **IMPORTANTE**: NÃO cria foreign keys para tabelas que só existem no Supabase
   - Normaliza telefones no formato internacional (+5531999999999)
   - Atualiza status de qualificação baseado na pontuação
   - Executado automaticamente no startup do servidor

**Labels Padrão Configuradas:**
| Nome | Cor | Form Status | Qualification Status |
|------|-----|-------------|---------------------|
| Contato inicial | Cinza (`hsl(0, 0%, 70%)`) | `not_sent` | - |
| Formulário incompleto | Amarelo (`hsl(45, 100%, 51%)`) | `incomplete` | - |
| Aprovado formulário | Verde (`hsl(142, 76%, 36%)`) | `completed` | `approved` |
| Reprovado formulário | Vermelho (`hsl(0, 84%, 60%)`) | `completed` | `rejected` |
| Marcação de reunião pendente | Laranja (`hsl(30, 100%, 50%)`) | `meeting_pending` | - |
| Marcação de reunião completo | Azul (`hsl(217, 91%, 60%)`) | `meeting_completed` | - |
| Consultor | Roxo (`hsl(280, 70%, 50%)`) | `consultor` | - |

**Endpoints Disponíveis:**
- `POST /api/leads/sync-from-supabase` - Sincroniza submissions do Supabase para PostgreSQL local
- `GET /api/leads/whatsapp-status` - Retorna status de leads com badges para o WhatsApp Dashboard
- `GET /api/whatsapp-complete/labels` - Retorna lista de labels configuradas
- `POST /api/leads/sync-from-submissions` - Sincroniza todas as submissions locais com leads

**Sincronização Automática:**
- ✅ Executada automaticamente ao iniciar o servidor
- ✅ Sincroniza dados do Supabase para PostgreSQL local
- ✅ Cria/atualiza leads com status correto (completed/rejected)
- ✅ NÃO cria foreign keys para `formularioId` e `submissionId` (tabelas existem apenas no Supabase)
- Atualiza leads em tempo real via polling de 10 segundos
- Pode ser executada manualmente via endpoints de sincronização

**Status Atual (Nov 3, 2025 - 20:48):**
- ✅ 7 labels criadas automaticamente no startup (incluindo novas labels personalizadas)
- ✅ Labels atualizadas: Contato inicial, Formulário incompleto, Aprovado formulário, Reprovado formulário, Marcação de reunião pendente, Marcação de reunião completo, Consultor
- ✅ Todos os endpoints funcionando perfeitamente
- ✅ Sincronização automática no startup FUNCIONANDO EM PRODUÇÃO
- ✅ Sincronização automática ao configurar Supabase FUNCIONANDO EM PRODUÇÃO
- ✅ Sistema 100% pronto para export - funciona automaticamente em novos Repls
- ✅ Documentação completa criada: `SISTEMA_ETIQUETAS_WHATSAPP_COMPLETO.md`
- ✅ **VERIFICADO E TESTADO:** Logs comprovam que tudo funciona perfeitamente

**Dashboard de Informações Recebidas:**
Localizado em `/formularios/dashboard`, mostra:
- Total de respostas recebidas
- Contadores de aprovados e reprovados
- Lista detalhada de cada submission com nome, email, telefone, pontuação e status
- Respostas completas de cada formulário