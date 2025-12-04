# 🚀 Guia Completo de Deploy - Moriva na Vercel

## 📋 Pré-requisitos

- ✅ Conta no GitHub (gratuita)
- ✅ Conta na Vercel (gratuita)
- ✅ Stripe em Test Mode configurado
- ✅ Supabase configurado

---

## 🎯 Métodos de Deploy

Você pode escolher entre **2 métodos**:

### 1. **Deploy via GitHub** (Recomendado) ⭐
   - Deploy automático a cada push
   - Rollback fácil
   - Preview de PRs
   - Melhor para produção

### 2. **Deploy Direto via CLI** (Mais Rápido)
   - Deploy instantâneo
   - Sem necessidade de GitHub
   - Ideal para testes rápidos

---

## 🔷 MÉTODO 1: Deploy via GitHub (Recomendado)

### Passo 1: Criar Repositório no GitHub

```bash
# Inicializar git (se ainda não foi feito)
cd /Volumes/Projetos/Moriva
git init

# Adicionar todos os arquivos
git add .

# Primeiro commit
git commit -m "feat: Moriva v2.0 - MVP completo"

# Criar repositório no GitHub
# 1. Acesse: https://github.com/new
# 2. Nome: moriva
# 3. Privado: SIM (recomendado)
# 4. Não adicione README, .gitignore ou license (já temos)
# 5. Clique em "Create repository"

# Adicionar remote origin (substitua SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/moriva.git

# Push para GitHub
git branch -M main
git push -u origin main
```

### Passo 2: Conectar Vercel ao GitHub

1. **Acesse:** https://vercel.com/new
2. **Clique em:** "Import Git Repository"
3. **Selecione:** O repositório "moriva"
4. **Configure:**
   - Framework Preset: **Next.js**
   - Root Directory: **./** (deixe como está)
   - Build Command: **npm run build**
   - Output Directory: **.next**
   - Install Command: **npm install**

5. **Clique em:** "Deploy" (vai falhar, mas é normal!)

### Passo 3: Configurar Variáveis de Ambiente na Vercel

1. **No dashboard da Vercel**, vá em:
   - **Settings** → **Environment Variables**

2. **Adicione TODAS as variáveis** (uma por uma):

```bash
# Copie do seu .env.local e adicione no painel da Vercel:

# App
NEXT_PUBLIC_APP_URL=https://SEU_DOMINIO.vercel.app

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://gjoyttnnciwkbgpabxwo.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role

# Stripe (Test Mode)
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_TEMPORARIO

# Stripe - Product IDs
STRIPE_PRODUCT_PRO_ID=prod_TXnuSbLsmFoRKM
STRIPE_PRODUCT_ENTERPRISE_ID=prod_TXnuVtZn1RC6hK

# Stripe - Price IDs
STRIPE_PRICE_PRO_MONTHLY_ID=price_1SaiJD0Tz9khDe1DeKODjCnl
STRIPE_PRICE_PRO_YEARLY_ID=price_1SaiJM0Tz9khDe1D330hKLv0
STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=price_1SaiJN0Tz9khDe1D5uSy8Q27
STRIPE_PRICE_ENTERPRISE_YEARLY_ID=price_1SaiJO0Tz9khDe1DAXh1QHHt

# QR Code
QR_CODE_SECRET_KEY=moriva-qr-secret-key-2024-production

# Opcionais (pode deixar vazio)
RESEND_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
TWILIO_WHATSAPP_NUMBER=
```

3. **Para cada variável:**
   - Clique em "Add" ou "New"
   - Name: nome da variável (ex: `NEXT_PUBLIC_APP_URL`)
   - Value: valor da variável
   - Environments: Selecione **Production**, **Preview**, **Development**
   - Clique em "Save"

### Passo 4: Fazer Redeploy

1. **Vá em:** "Deployments"
2. **Clique nos 3 pontinhos** do último deploy
3. **Clique em:** "Redeploy"
4. **Aguarde** (~2-3 minutos)
5. ✅ **Deploy concluído!**

### Passo 5: Configurar Webhook do Stripe

Após o deploy, você terá uma URL tipo: `https://moriva-xyz.vercel.app`

1. **Acesse:** https://dashboard.stripe.com/test/webhooks
2. **Clique em:** "+ Add endpoint"
3. **Endpoint URL:**
   ```
   https://SEU_DOMINIO.vercel.app/api/webhooks/stripe
   ```
4. **Events to send:** Selecione:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. **Clique em:** "Add endpoint"
6. **Copie o Signing secret** (whsec_...)
7. **Volte na Vercel** → Settings → Environment Variables
8. **Edite** `STRIPE_WEBHOOK_SECRET` e cole o valor copiado
9. **Redeploy** novamente

---

## 🔷 MÉTODO 2: Deploy Direto via CLI

### Passo 1: Login na Vercel

```bash
vercel login
```

Siga as instruções no navegador para autenticar.

### Passo 2: Deploy

```bash
cd /Volumes/Projetos/Moriva

# Deploy de teste (preview)
vercel

# Deploy para produção
vercel --prod
```

### Passo 3: Configurar Variáveis

```bash
# Adicionar variáveis via CLI (exemplo)
vercel env add NEXT_PUBLIC_APP_URL production
# Cole o valor quando solicitado

# Ou adicione via dashboard (mais fácil):
# https://vercel.com/seu-usuario/moriva/settings/environment-variables
```

### Passo 4: Redeploy com Variáveis

```bash
vercel --prod
```

---

## ✅ Checklist Pós-Deploy

Após o deploy, verifique:

- [ ] Site está online e carregando
- [ ] Login funciona
- [ ] Registro funciona
- [ ] Criação de assinatura funciona
- [ ] Webhook do Stripe está recebendo eventos
- [ ] QR Codes são gerados
- [ ] Upload de fotos funciona
- [ ] Analytics aparecem (Pro/Enterprise)

---

## 🧪 Testar o Deploy

### 1. Acessar o Site

```
https://SEU_DOMINIO.vercel.app
```

### 2. Criar uma Conta

1. Vá em `/auth/register`
2. Crie uma conta de teste
3. Faça login

### 3. Testar Checkout

1. Vá em `/pricing`
2. Clique em "Assinar" no plano Pro
3. Use cartão de teste: **4242 4242 4242 4242**
4. Complete o checkout
5. Verifique se foi redirecionado
6. Confira no dashboard se o plano mudou

### 4. Verificar Webhook

1. Acesse: https://dashboard.stripe.com/test/webhooks
2. Clique no webhook criado
3. Vá em "Recent events"
4. Verifique se há eventos com status "succeeded"

---

## 🔄 Atualizações Futuras

### Método GitHub (Automático)

```bash
# Fazer alterações no código
git add .
git commit -m "feat: nova funcionalidade"
git push

# Deploy automático na Vercel!
```

### Método CLI (Manual)

```bash
# Fazer alterações no código
vercel --prod
```

---

## 🌐 Configurar Domínio Customizado (Opcional)

### Se você tem um domínio (ex: moriva.com.br)

1. **Na Vercel:**
   - Settings → Domains
   - Add Domain
   - Digite: `moriva.com.br`

2. **No seu provedor de DNS:**
   - Adicione registro A ou CNAME conforme instruções da Vercel
   - Aguarde propagação (até 48h, geralmente minutos)

3. **Atualizar variável:**
   - `NEXT_PUBLIC_APP_URL=https://moriva.com.br`
   - Redeploy

---

## 🐛 Troubleshooting

### Build falhou

**Erro:** `Type error: ...`
```bash
# Localmente, verifique erros:
npm run type-check
npm run build

# Corrija os erros
# Commit e push (ou redeploy)
```

### Webhook não funciona

1. Verifique URL no Stripe está correta
2. Verifique `STRIPE_WEBHOOK_SECRET` na Vercel
3. Teste manualmente: `stripe trigger checkout.session.completed`
4. Veja logs na Vercel: Deployments → Clique no deploy → Functions

### Variáveis não foram aplicadas

1. Verifique se salvou na Vercel
2. Verifique se selecionou "Production"
3. Faça **Redeploy** (necessário após mudar variáveis)

### Imagens não carregam

1. Verifique `next.config.js` tem os domínios corretos
2. Supabase Storage está público? (bucket policies)
3. URL do Supabase está correto?

---

## 📊 Monitoramento

### Logs em Tempo Real

```bash
# Ver logs do deploy
vercel logs SEU_DOMINIO.vercel.app

# Ver logs de função específica
vercel logs SEU_DOMINIO.vercel.app --since=1h
```

### Analytics

- **Vercel Analytics:** Ative gratuitamente no dashboard
- **Stripe Dashboard:** Monitore transações
- **Supabase Dashboard:** Monitore banco de dados

---

## 💰 Custos

### Vercel (Hobby - Gratuito)
- ✅ 100 GB bandwidth/mês
- ✅ Deploy ilimitados
- ✅ Domínios customizados
- ✅ SSL automático
- ⚠️ Limite: 1000 serverless invocations/dia

### Vercel Pro ($20/mês) - Considere se:
- Mais de 1000 usuários ativos/dia
- Precisa de mais bandwidth
- Quer analytics avançados
- Precisa de suporte prioritário

---

## 🎯 Próximos Passos

Após deploy bem-sucedido:

1. ✅ **Testar tudo** (checklist acima)
2. ⏳ **Obter chave Resend** (emails)
3. ⏳ **Ativar Stripe Live Mode** (quando pronto)
4. ⏳ **Criar produtos em Live Mode**
5. ⏳ **Atualizar variáveis com Live Mode**
6. ⏳ **Testes com usuários pilotos**
7. ⏳ **Lançamento oficial!**

---

## 📚 Links Úteis

| Serviço | Dashboard |
|---------|-----------|
| **Vercel** | https://vercel.com/dashboard |
| **Supabase** | https://supabase.com/dashboard |
| **Stripe** | https://dashboard.stripe.com/test |
| **GitHub** | https://github.com |

---

## ✅ Resultado Final

**Após seguir este guia, você terá:**

- ✅ Site em produção na Vercel
- ✅ SSL automático (HTTPS)
- ✅ Deploy automático (via GitHub)
- ✅ Webhooks configurados
- ✅ Domínio .vercel.app grátis
- ✅ Pronto para receber usuários!

---

**🎉 Parabéns! Seu MVP está no ar!**

**URL:** https://SEU_DOMINIO.vercel.app  
**Tempo de deploy:** ~10-15 minutos  
**Custo:** R$ 0 (Vercel Hobby é grátis!)

---

**Criado em:** 04/12/2025  
**Projeto:** Moriva v2.0  
**Plataforma:** Vercel + Next.js 14

