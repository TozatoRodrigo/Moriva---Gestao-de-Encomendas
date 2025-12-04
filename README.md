# 🚀 Gestão de Encomendas V2.0

Sistema completo de gestão de encomendas para condomínios com features premium, integração Stripe e controle de planos.

## ✨ Features

### Core (Todos os Planos)
- ✅ Registro manual de encomendas
- ✅ Upload de fotos
- ✅ Notificações por email
- ✅ Interface responsiva

### Pro (R$ 299/mês)
- ✅ OCR Auto-preenchimento
- ✅ QR Code dinâmico
- ✅ Push notifications
- ✅ Analytics avançado
- ✅ API Access
- ✅ Importação em lote

### Enterprise (R$ 999/mês)
- ✅ Todas as features Pro +
- ✅ Múltiplos condomínios
- ✅ White label
- ✅ Integração ERP
- ✅ IoT Smart Lockers
- ✅ Suporte 24/7

## 🛠️ Stack Tecnológica

- **Framework**: Next.js 14.2
- **Linguagem**: TypeScript 5.5
- **Database**: Supabase (PostgreSQL)
- **Pagamentos**: Stripe
- **Autenticação**: Supabase Auth
- **UI**: Tailwind CSS + Radix UI
- **Forms**: React Hook Form + Zod
- **Email**: React Email

## 📦 Instalação

```bash
# Clone o repositório
git clone [seu-repo]
cd gestao-encomendas-producao

# Instale dependências
npm install

# Configure variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais

# Execute migrations do Supabase
# Acesse o SQL Editor no Supabase e execute:
# 1. supabase/subscriptions-schema.sql
# 2. supabase/subscriptions-policies.sql

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse: http://localhost:3000

## 🔐 Configuração

### 1. Supabase

1. Crie projeto em https://supabase.com
2. Copie URL e anon key
3. Execute os scripts SQL em `/supabase`

### 2. Stripe

1. Crie conta em https://stripe.com
2. Crie produtos (Pro e Enterprise)
3. Configure webhook: `/api/webhooks/stripe`
4. Copie as keys e IDs

### 3. Variáveis de Ambiente

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRODUCT_PRO_ID=
STRIPE_PRODUCT_ENTERPRISE_ID=
STRIPE_PRICE_PRO_MONTHLY_ID=
STRIPE_PRICE_PRO_YEARLY_ID=
STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=
STRIPE_PRICE_ENTERPRISE_YEARLY_ID=
```

## 📚 Documentação

- [Guia de Subscriptions](./docs/SUBSCRIPTION_SYSTEM.md)
- [Integração Stripe](./docs/STRIPE_INTEGRATION_GUIDE.md)
- [Plano de Desenvolvimento](./docs/PLANO_DESENVOLVIMENTO.md)

## 🧪 Testes

```bash
# Testes de tipo
npm run type-check

# Lint
npm run lint

# Testar webhooks localmente
npm run stripe:listen
```

## 🚀 Deploy

### Vercel (Recomendado)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Adicione as variáveis de ambiente no dashboard
```

### Docker

```bash
docker build -t gestao-encomendas .
docker run -p 3000:3000 gestao-encomendas
```

## 📖 Uso

### Proteger Feature

```tsx
import { FeatureGate } from '@/components/subscription/FeatureGate'

<FeatureGate feature="ocrAutoFill">
  <OCRScanner />
</FeatureGate>
```

### Verificar Limite

```tsx
import { checkUsageLimit } from '@/actions/subscription-actions'

const { allowed } = await checkUsageLimit('packages')
if (!allowed) {
  return { error: 'Limite atingido' }
}
```

### Checkout

```tsx
import { CheckoutButton } from '@/components/stripe/CheckoutButton'

<CheckoutButton plan="pro" interval="monthly">
  Assinar Pro
</CheckoutButton>
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT.

## 👤 Autor

Seu Nome - [@seutwitter](https://twitter.com/seutwitter)

## 🙏 Agradecimentos

- Supabase pela infraestrutura
- Stripe pelos pagamentos
- Vercel pelo hosting
- Radix UI pelos componentes
