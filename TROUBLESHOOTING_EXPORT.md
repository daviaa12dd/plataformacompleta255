# 🔧 TROUBLESHOOTING: EXPORT E IMPORT

## 🎯 Guia Completo de Resolução de Problemas

---

## 📋 ÍNDICE

1. [Problemas Durante a Limpeza](#problemas-durante-a-limpeza)
2. [Problemas Durante o Export](#problemas-durante-o-export)
3. [Problemas Durante o Import](#problemas-durante-o-import)
4. [Problemas Pós-Restauração](#problemas-pós-restauração)
5. [Problemas de Banco de Dados](#problemas-de-banco-de-dados)
6. [Problemas de Dependências](#problemas-de-dependências)
7. [Problemas de Servidor](#problemas-de-servidor)

---

## 🧹 PROBLEMAS DURANTE A LIMPEZA

### ❌ Problema: "cleanup-before-export.sh não encontrado"

**Sintomas:**
```bash
bash: cleanup-before-export.sh: No such file or directory
```

**Causas:**
- Arquivo não existe no projeto
- Você está no diretório errado

**Soluções:**
```bash
# 1. Verificar se o arquivo existe
ls -la cleanup-before-export.sh

# 2. Verificar se você está na raiz do projeto
pwd
# Deve mostrar: /home/runner/workspace ou similar

# 3. Se não existir, crie o arquivo
# Copie o conteúdo de: EXPORT_ZERO_CREDITOS.md (seção scripts)

# 4. Dê permissão de execução
chmod +x cleanup-before-export.sh
```

### ❌ Problema: "Permission denied"

**Sintomas:**
```bash
bash: ./cleanup-before-export.sh: Permission denied
```

**Soluções:**
```bash
# Dar permissão de execução
chmod +x cleanup-before-export.sh

# OU executar com bash diretamente
bash cleanup-before-export.sh
```

### ❌ Problema: "Projeto ainda grande após limpeza"

**Sintomas:**
```bash
📊 Tamanho final: 500MB  # Deveria ser ~50MB
```

**Diagnóstico:**
```bash
# Verificar o que está ocupando espaço
du -sh */ | sort -hr | head -10
```

**Soluções:**
```bash
# Se node_modules ainda existe:
rm -rf node_modules/

# Se vite timestamps ainda existem:
find . -name "vite.config.ts.timestamp-*" -delete

# Se .cache ainda existe:
rm -rf .cache/

# Verificar arquivos grandes individuais
find . -type f -size +10M -exec ls -lh {} \;
```

---

## 📤 PROBLEMAS DURANTE O EXPORT

### ❌ Problema: "Git não configurado"

**Sintomas:**
```bash
fatal: not a git repository
```

**Soluções:**
```bash
# 1. Inicializar git
git init

# 2. Configurar usuário (se necessário)
git config user.name "Seu Nome"
git config user.email "seu@email.com"

# 3. Adicionar arquivos
git add .

# 4. Fazer commit
git commit -m "Projeto otimizado para export"
```

### ❌ Problema: "Remote já existe"

**Sintomas:**
```bash
fatal: remote origin already exists
```

**Soluções:**
```bash
# Remover remote antigo
git remote remove origin

# Adicionar novo remote
git remote add origin https://github.com/usuario/repo.git

# Verificar
git remote -v
```

### ❌ Problema: "Push rejeitado"

**Sintomas:**
```bash
! [rejected]        main -> main (fetch first)
```

**Soluções:**
```bash
# Opção 1: Force push (se você tem certeza)
git push -f origin main

# Opção 2: Pull primeiro e merge
git pull origin main --allow-unrelated-histories
git push origin main

# Opção 3: Criar novo branch
git checkout -b main-backup
git push origin main-backup
```

### ❌ Problema: "Authentication failed"

**Sintomas:**
```bash
remote: Invalid username or password
```

**Soluções:**
```bash
# 1. Usar Personal Access Token (recomendado)
# Vá para: github.com/settings/tokens
# Crie um token com permissão "repo"
# Use o token como senha

# 2. Ou usar SSH
git remote set-url origin git@github.com:usuario/repo.git
```

---

## 📥 PROBLEMAS DURANTE O IMPORT

### ❌ Problema: "Agent está muito lento"

**Sintomas:**
- Import demorando 15-20 minutos
- Uso alto de créditos
- Progress bar travado

**Soluções:**
```
⚠️ ATENÇÃO: Você escolheu "Agent" em vez de "Skip"!

Como corrigir:
1. Cancele o import (se ainda em progresso)
2. Delete o Repl
3. Importe novamente
4. ESCOLHA "SKIP" desta vez!

Por que Skip é melhor:
✅ 10x mais rápido (2-3 min vs 15-20 min)
✅ 20x mais barato (~25 créditos vs ~500)
✅ Não modifica seu código
```

### ❌ Problema: "Import falhou no meio"

**Sintomas:**
```
Error: Import failed
Connection timeout
```

**Soluções:**
```bash
# 1. Verifique sua conexão de internet
# 2. Tente importar novamente
# 3. Use "Skip" em vez de "Agent"

# Se persistir:
# - Verifique se o repositório está público
# - Verifique se o tamanho está < 100MB
# - Tente em um horário diferente (menos tráfego)
```

### ❌ Problema: "Arquivos faltando após import"

**Sintomas:**
- package.json não encontrado
- Diretórios vazios
- Código fonte faltando

**Diagnóstico:**
```bash
# Verificar o que foi importado
ls -la

# Verificar se .gitignore está correto
cat .gitignore
```

**Soluções:**
```bash
# Se .gitignore estava muito agressivo:
# 1. Corrija o .gitignore localmente
# 2. Faça commit: git add . && git commit -m "Fix gitignore"
# 3. Push: git push
# 4. Re-importe no Replit
```

---

## 🔄 PROBLEMAS PÓS-RESTAURAÇÃO

### ❌ Problema: "npm install falha"

**Sintomas:**
```bash
npm ERR! code ETIMEDOUT
npm ERR! network timeout
npm ERR! fetch failed
```

**Soluções (tente em ordem):**
```bash
# 1. Pular download do Playwright
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
npm install

# 2. Limpar cache do npm
npm cache clean --force
npm install

# 3. Usar --force
npm install --force

# 4. Usar --legacy-peer-deps
npm install --legacy-peer-deps

# 5. Instalar sem scripts
npm install --ignore-scripts

# 6. Aumentar timeout
npm install --fetch-timeout=60000
```

### ❌ Problema: "npm install muito lento"

**Sintomas:**
- Instalação demorando > 10 minutos
- Progress bar travado
- "still installing..."

**Soluções:**
```bash
# 1. Verificar se está baixando Playwright browsers
# Pular isso economiza tempo e espaço:
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
npm install

# 2. Limpar lock file se estiver corrompido
rm -f package-lock.json
npm install

# 3. Verificar conexão
ping google.com

# 4. Tentar em horário diferente (menos tráfego)
```

### ❌ Problema: "drizzle-kit: command not found"

**Sintomas:**
```bash
npm run db:push
sh: 1: drizzle-kit: not found
```

**Soluções:**
```bash
# 1. Verificar se node_modules foi instalado
ls node_modules/.bin/drizzle-kit

# 2. Se não existe, reinstalar
npm install

# 3. Se existe mas não funciona, usar npx
npx drizzle-kit push

# 4. Verificar package.json
cat package.json | grep drizzle-kit
```

---

## 🗄️ PROBLEMAS DE BANCO DE DADOS

### ❌ Problema: "DATABASE_URL not set"

**Sintomas:**
```bash
⚠️ DATABASE_URL not set - running without database
Error: DATABASE_URL is required
```

**Soluções:**
```bash
# 1. Verificar se existe
env | grep DATABASE_URL

# 2. Se não existe, verificar no Replit:
# - Clique no cadeado (Secrets) no menu lateral
# - Verifique se DATABASE_URL está lá
# - Se não está, crie o banco de dados no Replit

# 3. Após configurar, reinicie o workflow
# No Replit: Clique em "⟳ Restart" no workflow "Dev Server"
```

### ❌ Problema: "Connection to database failed"

**Sintomas:**
```bash
Error: connect ECONNREFUSED
Error: password authentication failed
```

**Diagnóstico:**
```bash
# Verificar a string de conexão
echo $DATABASE_URL
# Deve ser algo como: postgresql://user:pass@host/db
```

**Soluções:**
```bash
# 1. Verificar se o banco existe
# No Replit: Database tool (ícone de cilindro)

# 2. Tentar conectar manualmente
psql $DATABASE_URL

# 3. Se falhar, recriar banco
# No Replit: Database > Delete > Create new

# 4. Atualizar DATABASE_URL nos Secrets
# 5. Reiniciar workflow
```

### ❌ Problema: "Schema sync failed"

**Sintomas:**
```bash
npm run db:push
Error: relation "users" does not exist
Error: column "id" does not exist
```

**Soluções:**
```bash
# 1. Forçar push do schema
npm run db:push --force

# 2. Se persistir, verificar shared/db-schema.ts
cat shared/db-schema.ts

# 3. Se arquivo não existe ou está corrompido
# Você precisará recriar o schema (veja EXPORT_ZERO_CREDITOS.md)

# 4. Verificar se drizzle.config.ts aponta corretamente
cat drizzle.config.ts
```

---

## 📦 PROBLEMAS DE DEPENDÊNCIAS

### ❌ Problema: "Module not found"

**Sintomas:**
```bash
Error: Cannot find module 'express'
Error: Cannot find module 'react'
```

**Soluções:**
```bash
# 1. Verificar se node_modules existe
ls -d node_modules

# 2. Se não existe:
npm install

# 3. Se existe mas módulo específico falta:
npm install express react react-dom

# 4. Verificar package.json
cat package.json | grep "express"
```

### ❌ Problema: "Peer dependency warning"

**Sintomas:**
```bash
npm WARN peerDependencies XXX requires YYY
```

**Soluções:**
```bash
# Geralmente pode ser ignorado
# Se causar problemas:

# 1. Instalar com --legacy-peer-deps
npm install --legacy-peer-deps

# 2. Ou instalar a dependência específica
npm install YYY@version
```

### ❌ Problema: "Package corrupted"

**Sintomas:**
```bash
npm ERR! sha512-... integrity checksum failed
npm ERR! Verification failed
```

**Soluções:**
```bash
# 1. Limpar cache
npm cache clean --force

# 2. Remover node_modules e lock
rm -rf node_modules package-lock.json

# 3. Reinstalar
npm install
```

---

## 🖥️ PROBLEMAS DE SERVIDOR

### ❌ Problema: "Port 5000 already in use"

**Sintomas:**
```bash
Error: listen EADDRINUSE: address already in use :::5000
```

**Soluções:**
```bash
# 1. No Replit: Restart workflow
# Clique em "⟳ Restart" no workflow "Dev Server"

# 2. Ou matar processo manualmente:
pkill -f node
pkill -f tsx

# 3. Tentar iniciar novamente
npm run dev

# 4. Se persistir, verificar se outro servidor está rodando
lsof -i :5000
```

### ❌ Problema: "Server not responding"

**Sintomas:**
- Browser mostra "Cannot GET /"
- Timeout na conexão
- Página em branco

**Diagnóstico:**
```bash
# 1. Verificar se servidor está rodando
ps aux | grep node

# 2. Verificar logs
# No Replit: Console tab
# Ou: npm run dev (para ver logs em tempo real)
```

**Soluções:**
```bash
# 1. Reiniciar servidor
# No Replit: Restart workflow

# 2. Verificar se há erros no código
# Veja os logs no Console

# 3. Verificar vite.config.ts
cat vite.config.ts
# host deve ser "0.0.0.0"
# port deve ser 5000

# 4. Verificar start.sh
cat start.sh
# PORT=5000 deve estar configurado
```

### ❌ Problema: "Hot reload not working"

**Sintomas:**
- Mudanças no código não aparecem
- Precisa recarregar manualmente
- "[vite] connected" não aparece

**Soluções:**
```bash
# 1. Verificar se Vite está rodando corretamente
# Logs devem mostrar: "✅ Vite development server initialized"

# 2. Limpar cache do Vite
rm -rf .vite/ .cache/
npm run dev

# 3. Verificar vite.config.ts
# hmr deve estar configurado para Replit

# 4. Hard refresh no browser
# Ctrl+Shift+R (Windows/Linux)
# Cmd+Shift+R (Mac)
```

---

## 🔍 DIAGNÓSTICO GERAL

### Script de Diagnóstico Completo

```bash
#!/bin/bash
echo "🔍 DIAGNÓSTICO COMPLETO DO PROJETO"
echo ""

echo "📦 Package.json:"
[ -f "package.json" ] && echo "✅ Existe" || echo "❌ NÃO existe"

echo "📂 node_modules:"
[ -d "node_modules" ] && echo "✅ Existe" || echo "❌ NÃO existe"

echo "🗄️ DATABASE_URL:"
[ -n "$DATABASE_URL" ] && echo "✅ Configurado" || echo "❌ NÃO configurado"

echo "🔧 Binários:"
[ -f "node_modules/.bin/vite" ] && echo "✅ vite" || echo "❌ vite"
[ -f "node_modules/.bin/drizzle-kit" ] && echo "✅ drizzle-kit" || echo "❌ drizzle-kit"
[ -f "node_modules/.bin/tsx" ] && echo "✅ tsx" || echo "❌ tsx"

echo "📁 Código fonte:"
[ -d "src" ] && echo "✅ src/" || echo "❌ src/"
[ -d "server" ] && echo "✅ server/" || echo "❌ server/"
[ -d "shared" ] && echo "✅ shared/" || echo "❌ shared/"

echo "⚙️ Configs:"
[ -f "vite.config.ts" ] && echo "✅ vite.config.ts" || echo "❌ vite.config.ts"
[ -f "drizzle.config.ts" ] && echo "✅ drizzle.config.ts" || echo "❌ drizzle.config.ts"
[ -f "start.sh" ] && echo "✅ start.sh" || echo "❌ start.sh"

echo ""
echo "📊 Tamanho dos principais diretórios:"
du -sh node_modules 2>/dev/null || echo "node_modules: não existe"
du -sh src 2>/dev/null || echo "src: não existe"
du -sh server 2>/dev/null || echo "server: não existe"

echo ""
echo "🖥️ Processos Node rodando:"
ps aux | grep -E "node|tsx" | grep -v grep || echo "Nenhum processo Node rodando"
```

Salve como `diagnose.sh`, dê permissão (`chmod +x diagnose.sh`) e execute (`./diagnose.sh`)

---

## 📞 CHECKLIST DE RESOLUÇÃO

Quando encontrar um problema, siga esta ordem:

### 1️⃣ Identificação
- [ ] Qual é o erro exato? (copie a mensagem)
- [ ] Quando acontece? (durante qual etapa?)
- [ ] É reproduzível? (acontece sempre?)

### 2️⃣ Diagnóstico
- [ ] Execute o script de diagnóstico
- [ ] Verifique os logs (Console no Replit)
- [ ] Procure o erro neste documento

### 3️⃣ Solução
- [ ] Tente a solução sugerida
- [ ] Documente o que funcionou
- [ ] Teste se está tudo OK

### 4️⃣ Validação
- [ ] Execute `bash validate-after-restore.sh`
- [ ] Teste login: daviemericko@gmail.com / 123456
- [ ] Verifique se servidor está rodando

---

## 🆘 CASOS EXTREMOS

### Opção Nuclear: "Começar do Zero"

Se nada funcionar, você pode recomeçar:

```bash
# 1. Fazer backup do que importa
cp package.json package.json.backup
cp -r src src.backup
cp -r server server.backup

# 2. Limpar tudo
rm -rf node_modules .cache dist .vite

# 3. Reinstalar do zero
npm install

# 4. Push do schema
npm run db:push --force

# 5. Iniciar servidor
npm run dev
```

---

## 📚 RECURSOS ADICIONAIS

- [EXPORT_ZERO_CREDITOS.md](./EXPORT_ZERO_CREDITOS.md) - Guia completo de export
- [GUIA_VISUAL_EXPORT.md](./GUIA_VISUAL_EXPORT.md) - Guia visual passo a passo
- [README.md](./README.md) - Documentação principal
- [DOCUMENTATION.md](./DOCUMENTATION.md) - Documentação técnica completa

---

**Última atualização:** 2 de Novembro de 2025  
**Versão:** 1.0 - Guia Completo de Troubleshooting
