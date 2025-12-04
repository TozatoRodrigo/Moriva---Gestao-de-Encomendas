# 🚀 Guia Rápido - Setup Moriva MVP

## ⏱️ Tempo Total: 30-60 minutos

---

## 1️⃣ Supabase (10-15 min)

### Criar Projeto
1. Acesse [supabase.com](https://supabase.com)
2. Criar novo projeto
3. Anote: URL e ANON_KEY

### Executar Migrations
No Supabase SQL Editor, execute os arquivos na ordem:

1. **subscriptions-schema.sql** (copia e cola)
2. **subscriptions-policies.sql**
3. **packages-schema.sql**
4. **packages-policies.sql**

### Criar Bucket de Storage
1. Vá em Storage
2. Criar bucket: `package-photos`
3. Tornar público (Public bucket)

---

## 2️⃣ Stripe (15-20 min)

### Criar Conta
1. Acesse [stripe.com](https://stripe.com)
2. Criar conta (mode TEST)
3. Copiar: Secret Key e Publishable Key

### Criar Produtos

#### Produto PRO
- Nome: "Moriva Pro"
- Preço mensal: R$ 299/mês
- Preço anual: R$ 2.990/ano (economize 17%)
- Metadata: `plan=pro`

#### Produto ENTERPRISE
- Nome: "Moriva Enterprise"
- Preço mensal: R$ 999/mês
- Preço anual: R$ 9.990/ano (economize 17%)
- Metadata: `plan=enterprise`

### Copiar IDs
Anote:
- Product IDs (2)
- Price IDs (4 - monthly e yearly de cada)

### Configurar Webhook
1. Vá em Developers > Webhooks
2. Adicionar endpoint: `https://SEU_DOMINIO/api/webhooks/stripe`
3. Eventos:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copiar: Webhook Secret

---

## 3️⃣ Resend (5 min)

### Criar Conta
1. Acesse [resend.com](https://resend.com)
2. Criar conta gratuita (3.000 emails/mês)
3. Copiar: API Key

### (Opcional) Verificar Domínio
Para emails de produção:
1. Adicionar domínio
2. Configurar DNS
3. Verificar

---

## 4️⃣ Variáveis de Ambiente (5 min)

Criar `.env.local` na raiz:

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRODUCT_PRO_ID=prod_...
STRIPE_PRODUCT_ENTERPRISE_ID=prod_...
STRIPE_PRICE_PRO_MONTHLY_ID=price_...
STRIPE_PRICE_PRO_YEARLY_ID=price_...
STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=price_...
STRIPE_PRICE_ENTERPRISE_YEARLY_ID=price_...

# Resend
RESEND_API_KEY=re_...
```

---

## 5️⃣ Rodar Aplicação (5 min)

### Instalar Dependências
```bash
npm install
```

### Rodar Dev Server
```bash
npm run dev
```

### Em Outro Terminal - Stripe Webhook
```bash
npm run stripe:listen
```

Copiar o webhook secret que aparecer e atualizar `.env.local`.

---

## 6️⃣ Testar (10 min)

### Fluxo Completo

1. **Cadastro**
   - Acesse http://localhost:3000
   - Clique "Começar Agora"
   - Registre com email/senha
   - Verifique email (Supabase Auth)

2. **Dashboard**
   - Faça login
   - Veja dashboard vazio
   - Explore navegação

3. **Registrar Encomenda**
   - Vá em "Encomendas"
   - Clique "Nova Encomenda"
   - Preencha:
     - Nome: João Silva
     - Apartamento: 101
     - Telefone: (11) 99999-9999
     - Transportadora: Correios
     - Código: BR123456789BR
   - Upload foto (opcional)
   - Clique "Registrar"
   - ✅ Verifique email recebido!

4. **Entregar Encomenda**
   - Na lista, clique "Marcar como entregue"
   - Digite: "João Silva"
   - Confirme
   - ✅ Verifique email de entrega!

5. **Testar Subscription**
   - Vá em "Assinatura"
   - Veja plano FREE atual
   - Acesse "Ver Planos"
   - Experimente checkout (use card de teste)
   - Card teste: `4242 4242 4242 4242`

---

## 7️⃣ Deploy (Opcional - 10 min)

### Vercel

1. Push para GitHub/GitLab
2. Conecte na Vercel
3. Configure env vars
4. Deploy!

### Atualizar URLs
- `NEXT_PUBLIC_APP_URL` com domínio real
- Webhook Stripe com URL real

---

## ✅ Checklist de Validação

Após setup, você deve conseguir:

- [ ] Fazer cadastro
- [ ] Fazer login
- [ ] Ver dashboard
- [ ] Registrar encomenda
- [ ] Receber email de encomenda
- [ ] Marcar como entregue
- [ ] Receber email de entrega
- [ ] Ver listagem de encomendas
- [ ] Filtrar encomendas
- [ ] Ver planos de subscription
- [ ] Acessar checkout Stripe
- [ ] Ver usage limits

---

## 🆘 Troubleshooting

### Email não chega
- Verifique API key do Resend
- Cheque logs do servidor
- Confirme `from` email válido

### Erro Supabase
- Confirme RLS policies aplicadas
- Verifique credenciais
- Bucket storage público?

### Erro Stripe
- Mode TEST ativado?
- Webhook secret correto?
- IDs dos produtos certos?

### Upload não funciona
- Bucket `package-photos` criado?
- Bucket é público?
- NEXT_PUBLIC_SUPABASE_URL correto?

---

## 📞 Comandos Úteis

```bash
# Dev
npm run dev

# Build
npm run build

# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format

# Stripe webhook local
npm run stripe:listen

# Supabase local
npm run supabase:start
npm run supabase:stop
npm run supabase:reset
```

---

## 🎯 Cards de Teste Stripe

```
Sucesso: 4242 4242 4242 4242
Falha: 4000 0000 0000 0002
3D Secure: 4000 0025 0000 3155

CVV: qualquer 3 dígitos
Data: qualquer data futura
```

---

## ✨ Features Implementadas

### MVP Core (100%)
✅ Autenticação  
✅ Dashboard  
✅ CRUD Encomendas  
✅ Upload de fotos  
✅ Notificações email  
✅ Subscriptions  
✅ Feature gates  
✅ Usage limits  

### Próximos (Premium)
⏳ QR Code dinâmico  
⏳ Analytics  
⏳ OCR  
⏳ WhatsApp/SMS  

---

**🚀 Bom desenvolvimento!**

Dúvidas? Consulte:
- `README.md` - Overview
- `MVP_FINAL_STATUS.md` - Status detalhado
- `MORIVA_PROJETO_ATUALIZADO.md` - Documentação completa

