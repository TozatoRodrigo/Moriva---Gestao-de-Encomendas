# 💳 Guia Completo de Integração com Stripe

## 📋 Índice
1. [Setup Inicial](#setup-inicial)
2. [Configuração no Dashboard Stripe](#configuração-no-dashboard-stripe)
3. [Webhooks](#webhooks)
4. [Testes](#testes)
5. [Deploy em Produção](#deploy-em-produção)
6. [Troubleshooting](#troubleshooting)

---

## 🚀 Setup Inicial

### 1. Instalar Dependências

```bash
npm install stripe @stripe/stripe-js sonner
npm install @radix-ui/react-alert-dialog @radix-ui/react-separator
```

### 2. Variáveis de Ambiente

Copie o `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

```env
# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Produtos e Preços (criar no próximo passo)
STRIPE_PRODUCT_PRO_ID=prod_...
STRIPE_PRODUCT_ENTERPRISE_ID=prod_...
STRIPE_PRICE_PRO_MONTHLY_ID=price_...
STRIPE_PRICE_PRO_YEARLY_ID=price_...
STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=price_...
STRIPE_PRICE_ENTERPRISE_YEARLY_ID=price_...
```

---

## 🎛️ Configuração no Dashboard Stripe

### 1. Acessar Dashboard
- Acesse: https://dashboard.stripe.com
- Faça login ou crie uma conta
- **IMPORTANTE**: Use o modo TEST para desenvolvimento

### 2. Criar Produtos

#### Produto: Pro

1. Vá em **Products** → **Add Product**
2. Preencha:
   - **Name**: Gestão de Encomendas - Pro
   - **Description**: Plano profissional para condomínios médios
3. Em **Pricing**:
   - **Monthly**:
     - Price: R$ 299,00
     - Billing period: Monthly
     - Currency: BRL
   - **Yearly**:
     - Price: R$ 2.990,00
     - Billing period: Yearly
     - Currency: BRL
4. Em **Metadata**, adicione:
   - Key: `plan`
   - Value: `pro`
5. Salve e copie:
   - `Product ID` → `STRIPE_PRODUCT_PRO_ID`
   - `Price ID` (monthly) → `STRIPE_PRICE_PRO_MONTHLY_ID`
   - `Price ID` (yearly) → `STRIPE_PRICE_PRO_YEARLY_ID`

#### Produto: Enterprise

Repita o processo acima com:
- **Name**: Gestão de Encomendas - Enterprise
- **Monthly**: R$ 999,00
- **Yearly**: R$ 9.990,00
- **Metadata**: `plan` = `enterprise`

### 3. Configurar Billing Portal

1. Vá em **Settings** → **Billing** → **Customer Portal**
2. Ative o portal
3. Configure:
   - **Allow customers to**:
     - ✅ Update payment methods
     - ✅ View invoices
     - ✅ Cancel subscriptions
   - **Cancellation behavior**:
     - Selecione "Cancel at period end"
4. Salve as configurações

---

## 🔔 Webhooks

### 1. Configurar Webhook Local (Desenvolvimento)

#### Instalar Stripe CLI

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Linux
wget -qO- https://packages.stripe.dev/keys/stripe-cli.asc | gpg --dearmor | sudo tee /usr/share/keyrings/stripe-cli-archive-keyring.gpg

# Windows
scoop install stripe
```

#### Fazer Login

```bash
stripe login
```

#### Rodar Webhook Forwarding

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copie o `webhook signing secret` (whsec_...) e adicione em `.env.local`:

```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 2. Configurar Webhook em Produção

1. Vá em **Developers** → **Webhooks**
2. Clique em **Add endpoint**
3. Preencha:
   - **Endpoint URL**: `https://seu-dominio.com/api/webhooks/stripe`
   - **Events to send**:
     - ✅ `checkout.session.completed`
     - ✅ `customer.subscription.created`
     - ✅ `customer.subscription.updated`
     - ✅ `customer.subscription.deleted`
     - ✅ `invoice.payment_succeeded`
     - ✅ `invoice.payment_failed`
4. Copie o `Signing secret` e adicione na produção

---

## 🧪 Testes

### 1. Testar Checkout

```tsx
// Adicione no seu pricing page
import { CheckoutButton } from '@/components/stripe/CheckoutButton'

<CheckoutButton plan="pro" interval="monthly">
  Assinar Pro Mensal
</CheckoutButton>
```

### 2. Cartões de Teste do Stripe

```
Sucesso: 4242 4242 4242 4242
Requer 3D Secure: 4000 0027 6000 3184
Falha: 4000 0000 0000 0002
Insuficiente: 4000 0000 0000 9995
```

**Dados adicionais para teste:**
- **CVC**: Qualquer 3 dígitos (ex: 123)
- **Data**: Qualquer data futura (ex: 12/25)
- **CEP**: Qualquer (ex: 12345-678)

### 3. Testar Webhooks Localmente

```bash
# Terminal 1: Rodar app
npm run dev

# Terminal 2: Rodar webhook forwarding
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Terminal 3: Testar evento
stripe trigger checkout.session.completed
```

### 4. Verificar Subscription no Banco

```sql
-- Ver subscriptions criadas
SELECT * FROM subscriptions ORDER BY created_at DESC;

-- Ver uso atual
SELECT * FROM subscription_with_usage WHERE user_id = 'user-uuid';
```

---

## 🚀 Deploy em Produção

### 1. Checklist Pré-Deploy

- [ ] Produtos criados no modo **LIVE** do Stripe
- [ ] Webhook configurado com URL de produção
- [ ] Variáveis de ambiente configuradas
- [ ] Testado fluxo completo em TEST
- [ ] RLS policies ativas no Supabase

### 2. Variáveis no Vercel/Hosting

```bash
# Adicione as variáveis de produção
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_... (da produção)
STRIPE_PRODUCT_PRO_ID=prod_... (live)
STRIPE_PRODUCT_ENTERPRISE_ID=prod_... (live)
# ... todos os PRICE_IDs da produção
```

### 3. Ativar Modo Live

No Dashboard Stripe:
1. Toggle "Test mode" OFF (canto superior direito)
2. Recrie produtos e preços no modo LIVE
3. Configure webhook com URL de produção
4. Atualize todas as variáveis de ambiente

---

## 🛠️ Uso no Código

### 1. Página de Pricing

```tsx
// app/pricing/page.tsx
import { CheckoutButton } from '@/components/stripe/CheckoutButton'

export default function PricingPage() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Plano Pro */}
      <div className="border rounded-lg p-6">
        <h3>Pro</h3>
        <p className="text-3xl font-bold">R$ 299/mês</p>
        <CheckoutButton plan="pro" interval="monthly">
          Assinar Agora
        </CheckoutButton>
      </div>

      {/* Plano Enterprise */}
      <div className="border rounded-lg p-6">
        <h3>Enterprise</h3>
        <p className="text-3xl font-bold">R$ 999/mês</p>
        <CheckoutButton plan="enterprise" interval="monthly">
          Assinar Agora
        </CheckoutButton>
      </div>
    </div>
  )
}
```

### 2. Página de Billing

```tsx
// app/settings/billing/page.tsx
import { BillingManagement } from '@/components/stripe/BillingManagement'

export default function BillingPage() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Gerenciar Assinatura</h1>
      <BillingManagement />
    </div>
  )
}
```

### 3. Verificar Status da Subscription

```tsx
'use client'

import { useSubscription } from '@/hooks/useSubscription'

export function MyComponent() {
  const { subscription, loading } = useSubscription()

  if (loading) return <div>Carregando...</div>

  return (
    <div>
      <p>Plano: {subscription?.plan}</p>
      <p>Status: {subscription?.status}</p>
      {subscription?.cancel_at_period_end && (
        <p className="text-red-500">
          Subscription será cancelada em{' '}
          {new Date(subscription.current_period_end).toLocaleDateString()}
        </p>
      )}
    </div>
  )
}
```

---

## 🔍 Troubleshooting

### Erro: "No such price"

**Causa**: Price ID incorreto ou não existe no modo atual (test/live)
**Solução**: 
1. Verifique se está usando o price ID correto
2. Confirme que está no modo certo (test/live)
3. Copie o price ID direto do dashboard

### Webhook não recebe eventos

**Causa**: URL incorreta ou webhook secret errado
**Solução**:
1. Verifique a URL do webhook
2. Confirme que o secret está correto
3. Teste manualmente: `stripe trigger checkout.session.completed`
4. Verifique logs: https://dashboard.stripe.com/webhooks

### Subscription não aparece no banco

**Causa**: Webhook não processou ou erro no handler
**Solução**:
1. Verifique logs do webhook no Stripe Dashboard
2. Cheque logs do servidor (`console.log` no webhook handler)
3. Confirme que `SUPABASE_SERVICE_ROLE_KEY` está correta
4. Teste manualmente o evento

### Erro: "No such customer"

**Causa**: Customer ID não existe ou foi deletado
**Solução**:
1. Verifique se o customer existe no Stripe
2. Recrie o customer se necessário
3. Atualize `stripe_customer_id` na tabela subscriptions

### Checkout redireciona mas não cria subscription

**Causa**: Metadata do checkout não está correta
**Solução**:
1. Verifique que `userId` está sendo passado no metadata
2. Confirme que o webhook `checkout.session.completed` está ativo
3. Olhe os logs do webhook

---

## 📊 Monitoramento

### Queries Úteis

```sql
-- Subscriptions ativas
SELECT COUNT(*) as active_subs
FROM subscriptions 
WHERE status = 'active';

-- Revenue mensal estimado
SELECT 
  plan,
  COUNT(*) as count,
  CASE 
    WHEN plan = 'pro' THEN COUNT(*) * 299
    WHEN plan = 'enterprise' THEN COUNT(*) * 999
    ELSE 0
  END as revenue
FROM subscriptions
WHERE status IN ('active', 'trialing')
GROUP BY plan;

-- Trials que terminam esta semana
SELECT * 
FROM subscriptions 
WHERE status = 'trialing' 
AND trial_end < NOW() + INTERVAL '7 days';
```

### Métricas no Stripe Dashboard

1. **Overview**: MRR, novos clientes, churn
2. **Subscriptions**: Todos os status
3. **Customers**: Base de clientes
4. **Failed payments**: Pagamentos com problema

---

## 📚 Recursos Adicionais

- [Stripe Docs](https://stripe.com/docs)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Webhooks Guide](https://stripe.com/docs/webhooks)
- [Billing Portal](https://stripe.com/docs/billing/subscriptions/integrating-customer-portal)

---

## ✅ Checklist Final

- [ ] Produtos criados no Stripe
- [ ] Preços configurados
- [ ] Webhooks ativos
- [ ] Variáveis de ambiente corretas
- [ ] Fluxo de checkout testado
- [ ] Fluxo de cancelamento testado
- [ ] Portal de billing configurado
- [ ] Documentação lida e entendida

---

**🎉 Integração completa! Seu sistema está pronto para aceitar pagamentos!**
