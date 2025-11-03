# ExecutiveAI Pro - Business Management SaaS Platform

Full-stack SaaS platform with AI-powered business management, executive dashboard, Google Calendar integration, Notion-style workspace, Pluggy.ai billing integration, and biometric authentication.

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Push database schema
npm run db:push

# 3. Start development server
npm run dev
```

**Login:** daviemericko@gmail.com / 123456

---

## 📚 Documentation

**📖 [DOCUMENTATION.md](DOCUMENTATION.md)** - Complete consolidated documentation (all-in-one):
- Quick start guide
- Architecture & tech stack
- All features explained
- Environment variables
- Integrations setup
- Production deployment
- Troubleshooting

**💰 [QUICK_EXPORT_GUIDE.md](QUICK_EXPORT_GUIDE.md)** - **ECONOMIZE 90% DE CRÉDITOS!**
- Guia rápido em 3 passos
- Export otimizado (~64MB vs 847MB)
- Scripts automáticos de limpeza

**📊 [CREDITS_OPTIMIZATION.md](CREDITS_OPTIMIZATION.md)** - Guia completo de otimização:
- Como funcionam os créditos no Replit
- Análise detalhada de uso de espaço
- Boas práticas e automação
- Troubleshooting e dicas avançadas

---

## 💰 Otimização de Créditos - ECONOMIZE 95%! 🚀

**⚠️ ATENÇÃO:** Este projeto tem **994MB** sem otimização. Com limpeza adequada: **~50MB** (~95% de economia!)

### ⚡ Process Ultra Rápido (3 comandos)

```bash
# 1️⃣ ANTES de exportar (reduz 994MB → 50MB)
bash cleanup-before-export.sh

# 2️⃣ Export para GitHub e importe no Replit com "Skip" (NÃO Agent!)

# 3️⃣ DEPOIS de importar no novo Replit (restaura tudo)
bash restore-after-import.sh
```

**🎉 Resultado:** 95% menos créditos, 85% menos tempo, 100% funcional!

### 📊 Análise de Tamanho

| Item | Tamanho | Ação |
|------|---------|------|
| `node_modules/` | ~850MB | ✅ Remover (npm install reinstala) |
| `vite.config.ts.timestamp-*` | ~50MB | ✅ Remover (cache do Vite) |
| `.cache/` | ~10MB | ✅ Remover (temporário) |
| `dist/` | ~5MB | ✅ Remover (npm run build regenera) |
| `package-lock.json` | ~500KB | ⚠️ Opcional (regenerado) |
| **TOTAL REMOVÍVEL** | **~920MB** | **93% do projeto!** |
| Código-fonte essencial | **~50MB** | ❌ Manter (necessário) |

### 📚 Guias Completos de Export

🌟 **NOVO!** [RESUMO_EXPORT_SIMPLES.md](RESUMO_EXPORT_SIMPLES.md) - **COMECE AQUI!**
- Guia ultra simples em 3 comandos
- Perfeito para quem quer economia rápida

💎 [EXPORT_ZERO_CREDITOS.md](EXPORT_ZERO_CREDITOS.md) - **Guia Definitivo**
- Documentação completa de A a Z
- Economia de 95% explicada em detalhes
- Troubleshooting e problemas comuns

⚡ [QUICK_EXPORT_GUIDE.md](QUICK_EXPORT_GUIDE.md) - Guia Rápido
- Processo em 3 passos
- Checklist completo

🔧 [CREDITS_OPTIMIZATION.md](CREDITS_OPTIMIZATION.md) - Detalhes Técnicos
- Como funcionam os créditos
- Boas práticas avançadas

📄 [COMO_EXPORTAR.txt](COMO_EXPORTAR.txt) - Guia Visual
- Texto puro com instruções passo a passo

### 🛠️ Scripts Disponíveis

```bash
# Limpar projeto antes de exportar (994MB → 50MB)
bash cleanup-before-export.sh

# Restaurar projeto após importar (instala tudo)
bash restore-after-import.sh

# Verificar tamanho do projeto
bash check-size.sh

# Ou apenas:
du -sh .
```

### 💡 Dicas Essenciais

✅ **SEMPRE** execute `cleanup-before-export.sh` antes de exportar  
✅ **SEMPRE** use "Skip" (NÃO Agent) ao importar no Replit  
✅ **SEMPRE** execute `restore-after-import.sh` após importar  

❌ **NUNCA** faça commit de `node_modules/`  
❌ **NUNCA** use Agent no import (gasta créditos à toa)  
❌ **NUNCA** exporte sem limpar primeiro  

### 📈 Comparação de Custos

| | SEM Otimização | COM Otimização | Economia |
|-|----------------|----------------|----------|
| **Tamanho** | 994MB | 50MB | **95%** |
| **Créditos*** | ~500 | ~25 | **95%** |
| **Tempo export** | 15-20min | 2-3min | **85%** |
| **Tempo import** | 15-20min | 3-5min | **75%** |

*Valores aproximados, podem variar

---

## ✨ Key Features

- 🎯 **Executive Dashboard** - Real-time business metrics and client analytics
- 📅 **Google Calendar Sync** - Automatic event synchronization
- 🔐 **Multi-tenant Auth** - JWT + biometric authentication (mobile)
- 📊 **Workspace** - Notion-style editor with pages, databases, and Kanban boards
- 💳 **Billing (Pluggy)** - Open Banking integration with 200+ Brazilian banks
- 📎 **File Management** - Upload receipts, automatic OCR processing via N8N
- 📱 **PWA** - Installable app with offline support and push notifications
- 📞 **WhatsApp Business** - Client messaging via Evolution API
- 🌙 **Premium UI** - Dark theme with glassmorphism and golden accents

---

## 🏗️ Tech Stack

**Frontend:**
- React 18 + TypeScript + Vite
- Tailwind CSS + Radix UI
- React Query (TanStack Query)
- Wouter (routing)

**Backend:**
- Express.js + TypeScript
- PostgreSQL (Drizzle ORM)
- JWT authentication
- Multi-tenant support

**Integrations:**
- Pluggy.ai (Open Banking)
- Supabase (Workspace storage)
- Google Calendar API
- Evolution API (WhatsApp)
- N8N (automation)
- Sentry (monitoring)
- Resend (email)

---

## 📁 Project Structure

```
├── src/                      # Frontend
│   ├── platforms/            # Platform-specific apps
│   │   ├── desktop/          # Desktop version
│   │   ├── mobile/           # Mobile version
│   │   └── shared/           # Shared components/hooks
│   ├── components/           # UI components
│   └── hooks/                # React Query hooks
├── server/                   # Backend API
│   ├── routes/               # API endpoints (14 files)
│   ├── index.ts              # Server entry
│   └── db.ts                 # Database config
├── shared/                   # Shared types
│   └── db-schema.ts          # Drizzle schema
├── GUIDE.md                  # Complete guide
└── README.md                 # This file
```

---

## 🔌 Integrations Setup

All integrations are **optional** and configured via the web UI:

1. **Pluggy (Billing):** `/faturamento` → Configurações
2. **Supabase (Workspace):** `/configuracoes` → Supabase section
3. **Google Calendar:** `/configuracoes` → Google Calendar section
4. **WhatsApp:** `/configuracoes` → WhatsApp section
5. **N8N (Automation):** Database or env var `N8N_WEBHOOK_URL`

See **[GUIDE.md](GUIDE.md)** for detailed setup instructions.

---

## 🚀 Production Deployment

### Replit Deploy

1. Set environment variables (see GUIDE.md for full list):
   - `DATABASE_URL`
   - `JWT_SECRET` (strong random secret)
   - `SESSION_SECRET` (strong random secret)
   - User credentials

2. Deploy:
   - Type: **VM** (persistent server)
   - Run: `npm start`
   - Click **Deploy**

### Other Platforms

```bash
# Build
npm run build

# Start
npm start
```

Binds to `0.0.0.0:5000` (configure port via `PORT` env var).

---

## 🧪 Testing

```bash
# Run development server
npm run dev

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@empresa.com","password":"123456"}'
```

See **[GUIDE.md](GUIDE.md)** for comprehensive testing guide.

---

## 🔒 Security

**Development:** Uses default credentials in `start.sh` (INSECURE)

**Production:** MUST set ALL secrets via environment variables:
- Generate new `JWT_SECRET` and `SESSION_SECRET`
- Use bcrypt-hashed passwords
- Never commit API keys or secrets

**Rate Limiting:**
- Auth endpoints: 5 requests / 15 min
- Protected against brute force attacks

---

## 📊 API Endpoints

### Core
- `POST /api/auth/login` - Authentication
- `GET /api/dashboard/metrics` - Dashboard metrics
- `GET /api/clients` - Client management

### Billing
- `GET /api/pluggy/transactions` - Bank transactions
- `GET /api/pluggy/bills` - Credit card bills
- `POST /api/attachments/upload` - Upload receipt

### Workspace
- `GET /api/workspace/pages` - List pages
- `POST /api/workspace/save` - Save page

### WhatsApp
- `GET /api/evolution/qrcode` - Get QR code
- `GET /api/evolution/status` - Connection status

See **[GUIDE.md](GUIDE.md)** for complete API reference.

---

## 🐛 Troubleshooting

### App won't load
```bash
npm run dev
# Check logs for port 5000
```

### Database errors
```bash
npm run db:push --force
```

### Git errors
```bash
git fsck --full
git gc --aggressive --prune=now
```

See **[GUIDE.md](GUIDE.md)** for more troubleshooting.

---

## 💡 Credits Optimization

**Reduce import costs:**

1. Create `.gitignore` (excludes `node_modules`)
2. Run `rm -rf node_modules` before export
3. Import with **Skip** (not Agent!)
4. Run setup: `npm install && npm run db:push`

**Before optimization:**
- 21 MD files (220KB)
- node_modules (744MB)

**After optimization:**
- 4 MD files (50KB) - **77% reduction**
- .gitignore prevents large file imports

---

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start dev server (with HMR)
npm run dev

# Database operations
npm run db:push              # Push schema changes
npm run db:push --force      # Force reset schema

# Production build
npm run build
npm start
```

---

## 📄 License

Proprietary - All rights reserved

---

## 📞 Support

Issues? Check:
1. `npm install` executed
2. Database created and schema pushed
3. Workflow "Dev Server" running
4. **[GUIDE.md](GUIDE.md)** for detailed help

---

✅ **Status:** Production Ready  
📅 **Last Updated:** October 21, 2025  
🔗 **Platform:** Optimized for Replit deployment
