# 📁 Estrutura do Projeto - Gestão de Encomendas V2.0

## 📊 Visão Geral da Estrutura

```
gestao-encomendas-producao/
├── 📁 app/                     # Next.js App Router
│   ├── api/                    # API Routes
│   │   └── webhooks/
│   │       └── stripe/         # Webhook Stripe
│   ├── (dashboard)/            # Rotas autenticadas
│   │   ├── encomendas/        # Gestão de encomendas
│   │   └── settings/
│   │       └── billing/       # Gerenciar assinatura
│   ├── auth/                   # Autenticação
│   ├── pricing/                # Página de preços
│   ├── layout.tsx              # Layout principal
│   ├── page.tsx                # Homepage
│   └── globals.css             # Estilos globais
│
├── 📁 components/              # Componentes React
│   ├── ui/                     # Componentes base (Shadcn)
│   │   ├── alert-dialog.tsx
│   │   ├── alert.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── progress.tsx
│   │   ├── separator.tsx
│   │   ├── switch.tsx
│   │   └── tabs.tsx
│   ├── subscription/           # Features de subscription
│   │   ├── FeatureGate.tsx    # Controle de acesso
│   │   └── UsageLimitAlert.tsx # Alertas de limite
│   ├── stripe/                 # Componentes Stripe
│   │   ├── CheckoutButton.tsx  # Botão de checkout
│   │   └── BillingManagement.tsx # Gerenciar billing
│   └── packages/               # Gestão de encomendas
│       └── DynamicQRCode.tsx   # QR Code dinâmico
│
├── 📁 actions/                 # Server Actions
│   ├── subscription-actions.ts # Ações de subscription
│   └── stripe-checkout.ts      # Ações de checkout
│
├── 📁 lib/                     # Bibliotecas e utilities
│   ├── stripe/
│   │   ├── stripe-config.ts    # Config do Stripe
│   │   └── helpers.ts          # Helpers Stripe
│   ├── supabase/
│   │   ├── server.ts           # Cliente server
│   │   └── client.ts           # Cliente browser
│   └── utils.ts                # Funções utilitárias
│
├── 📁 types/                   # TypeScript Types
│   ├── subscription.types.ts   # Types de subscription
│   ├── stripe.types.ts         # Types do Stripe
│   └── plans.ts                # Types de planos
│
├── 📁 hooks/                   # React Hooks
│   ├── useSubscription.ts      # Hook de subscription
│   └── use-plan.ts             # Hook de plano
│
├── 📁 supabase/                # Supabase SQL
│   ├── subscriptions-schema.sql   # Schema do banco
│   └── subscriptions-policies.sql # RLS Policies
│
├── 📁 docs/                    # Documentação
│   ├── SUBSCRIPTION_SYSTEM.md  # Guia de subscriptions
│   ├── STRIPE_INTEGRATION_GUIDE.md # Guia Stripe
│   ├── PLANO_DESENVOLVIMENTO.md # Plano de dev
│   └── COMPARATIVO_V1_V2.md    # Comparativo versões
│
├── 📁 public/                  # Assets públicos
│
├── 📄 package.json             # Dependências
├── 📄 tsconfig.json            # Config TypeScript
├── 📄 next.config.js           # Config Next.js
├── 📄 tailwind.config.ts       # Config Tailwind
├── 📄 .env.example             # Exemplo env vars
├── 📄 .gitignore               # Git ignore
└── 📄 README.md                # Documentação principal
```

---

## 📂 Descrição Detalhada

### 🔵 `/app` - Rotas e Páginas

| Diretório | Descrição |
|-----------|-----------|
| `api/webhooks/stripe/` | Handler de webhooks do Stripe |
| `(dashboard)/encomendas/` | CRUD de encomendas |
| `(dashboard)/settings/billing/` | Gerenciar assinatura |
| `auth/` | Login, registro, forgot password |
| `pricing/` | Página de planos e preços |

### 🟢 `/components` - Componentes Reutilizáveis

#### `ui/` - Componentes Base
Componentes do Shadcn UI customizados:
- Buttons, Cards, Alerts
- Dialogs, Tabs, Progress
- Separators, Switches

#### `subscription/` - Sistema de Subscriptions
- **FeatureGate**: Bloqueia/libera features por plano
- **UsageLimitAlert**: Mostra alertas de limite atingido

#### `stripe/` - Integração Stripe
- **CheckoutButton**: Botão para iniciar checkout
- **BillingManagement**: Gerenciar subscription completa

#### `packages/` - Gestão de Encomendas
- **DynamicQRCode**: QR Code que muda a cada 5 minutos

### 🟡 `/actions` - Server Actions

| Arquivo | Funções |
|---------|---------|
| `subscription-actions.ts` | getCurrentSubscription, checkUsageLimit, upgradePlan |
| `stripe-checkout.ts` | createCheckoutSession, createPortalSession, cancelSubscription |

### 🔴 `/lib` - Bibliotecas

#### `stripe/`
- **stripe-config.ts**: Inicialização e config
- **helpers.ts**: Formatadores, mappers

#### `supabase/`
- **server.ts**: Cliente para Server Components
- **client.ts**: Cliente para Client Components

#### Outros
- **utils.ts**: cn(), formatCurrency(), formatDate()

### 🟣 `/types` - TypeScript

| Arquivo | Conteúdo |
|---------|----------|
| `subscription.types.ts` | Subscription, SubscriptionFeatures, SubscriptionLimits |
| `stripe.types.ts` | StripeProduct, StripePrice, StripeCheckoutSession |
| `plans.ts` | Definições de planos |

### 🟠 `/hooks` - React Hooks

- **useSubscription**: Estado global de subscription
- **use-plan**: Verificações de plano

### 🔵 `/supabase` - Database

- **subscriptions-schema.sql**: Tabelas, triggers, functions
- **subscriptions-policies.sql**: Row Level Security

---

## 🎯 Arquivos Principais

### Configuração

| Arquivo | Propósito |
|---------|-----------|
| `package.json` | Dependências e scripts |
| `tsconfig.json` | Config TypeScript |
| `next.config.js` | Config Next.js |
| `tailwind.config.ts` | Config Tailwind CSS |
| `.env.example` | Template de variáveis |

### Documentação

| Arquivo | Conteúdo |
|---------|----------|
| `README.md` | Guia geral do projeto |
| `ESTRUTURA.md` | Este arquivo |
| `docs/SUBSCRIPTION_SYSTEM.md` | Guia completo subscriptions |
| `docs/STRIPE_INTEGRATION_GUIDE.md` | Setup Stripe passo a passo |

---

## 🚀 Fluxo de Dados

### 1. Autenticação
```
Login → Supabase Auth → Session → Middleware → Protected Routes
```

### 2. Subscription
```
User → getCurrentSubscription() → Supabase → FeatureGate → Render/Block
```

### 3. Checkout
```
Click "Assinar" → createCheckoutSession() → Stripe Checkout → Webhook → Update DB
```

### 4. Feature Access
```
Component → FeatureGate → hasFeature() → subscription.features.ocrAutoFill → true/false
```

### 5. Usage Limits
```
Action → checkUsageLimit() → subscription_usage table → allowed: true/false
```

---

## 📦 Componentes por Categoria

### Autenticação
- LoginForm
- RegisterForm
- ForgotPasswordForm

### Subscriptions
- FeatureGate ⭐
- UsageLimitAlert ⭐
- UsageDashboard
- PlanBadge

### Stripe
- CheckoutButton ⭐
- BillingManagement ⭐
- PricingCards
- InvoiceList

### Encomendas
- PackageForm
- PackageCard
- DynamicQRCode ⭐
- PackageList
- OCRScanner (Pro)
- BulkImporter (Pro)

### UI Base
- Button, Card, Alert
- Dialog, Tabs, Progress
- Badge, Separator, Switch

---

## 🔑 Variáveis de Ambiente

### Obrigatórias

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

### Produtos/Preços Stripe

```env
STRIPE_PRODUCT_PRO_ID=
STRIPE_PRODUCT_ENTERPRISE_ID=
STRIPE_PRICE_PRO_MONTHLY_ID=
STRIPE_PRICE_PRO_YEARLY_ID=
STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=
STRIPE_PRICE_ENTERPRISE_YEARLY_ID=
```

---

## 📝 Scripts NPM

```bash
# Desenvolvimento
npm run dev              # Inicia dev server

# Build
npm run build            # Build para produção
npm start                # Inicia produção

# Qualidade
npm run lint             # ESLint
npm run type-check       # TypeScript check
npm run format           # Prettier format

# Stripe
npm run stripe:listen    # Webhook forwarding

# Supabase
npm run supabase:start   # Inicia Supabase local
npm run supabase:stop    # Para Supabase
npm run supabase:reset   # Reset database
```

---

## 🎨 Convenções de Código

### Nomenclatura

- **Componentes**: PascalCase (FeatureGate.tsx)
- **Hooks**: camelCase com use (useSubscription.ts)
- **Actions**: kebab-case (subscription-actions.ts)
- **Types**: PascalCase com .types (subscription.types.ts)

### Estrutura de Componente

```tsx
// Imports
import { ... } from '...'

// Types
interface Props {
  ...
}

// Component
export function ComponentName({ ...props }: Props) {
  // Hooks
  const [state, setState] = useState()
  
  // Handlers
  const handleClick = () => {}
  
  // Render
  return (
    <div>...</div>
  )
}
```

### Server Actions

```tsx
'use server'

export async function actionName(
  param: Type
): Promise<{ data: T | null; error: string | null }> {
  try {
    // Logic
    return { data: result, error: null }
  } catch (error) {
    return { data: null, error: error.message }
  }
}
```

---

## 🔒 Segurança

### RLS Policies
- Usuários veem apenas suas subscriptions
- Admins têm acesso total
- Service role bypassa RLS (webhooks)

### Environment Variables
- Nunca commitar .env
- Usar .env.local para desenvolvimento
- Variáveis sensíveis no Vercel/hosting

### Stripe
- Webhook signature verification
- Metadata tracking
- HTTPS obrigatório em produção

---

## 📚 Recursos de Aprendizado

### Documentação Oficial
- [Next.js](https://nextjs.org/docs)
- [Supabase](https://supabase.com/docs)
- [Stripe](https://stripe.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Guias Internos
- [Sistema de Subscriptions](./docs/SUBSCRIPTION_SYSTEM.md)
- [Integração Stripe](./docs/STRIPE_INTEGRATION_GUIDE.md)
- [Plano de Desenvolvimento](./docs/PLANO_DESENVOLVIMENTO.md)

---

**✨ Estrutura organizada e pronta para produção!**
