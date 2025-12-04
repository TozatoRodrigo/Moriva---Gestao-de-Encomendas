# 🚀 Como Começar - Guia Rápido

## ⚡ Quick Start (5 minutos)

```bash
# 1. Clone/baixe o projeto
cd gestao-encomendas-producao

# 2. Instale dependências
npm install

# 3. Configure variáveis
cp .env.example .env.local
# Edite .env.local

# 4. Rode o projeto
npm run dev
```

Acesse: http://localhost:3000

---

## 📋 Checklist Completo

### ✅ Passo 1: Setup Inicial

- [ ] Node.js 18+ instalado
- [ ] NPM 9+ instalado
- [ ] Git instalado
- [ ] Editor de código (VS Code recomendado)

### ✅ Passo 2: Supabase

1. Acesse https://supabase.com
2. Crie novo projeto
3. Copie:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`

4. Execute SQL:
   ```sql
   -- No SQL Editor do Supabase:
   -- 1. Copie todo conteúdo de: supabase/subscriptions-schema.sql
   -- 2. Execute
   -- 3. Copie todo conteúdo de: supabase/subscriptions-policies.sql
   -- 4. Execute
   ```

### ✅ Passo 3: Stripe

1. Acesse https://dashboard.stripe.com
2. **Modo TEST** ativado
3. Crie Produto Pro:
   - Nome: "Gestão de Encomendas - Pro"
   - Preço mensal: R$ 299,00
   - Preço anual: R$ 2.990,00
   - Metadata: plan = "pro"
4. Crie Produto Enterprise:
   - Nome: "Gestão de Encomendas - Enterprise"
   - Preço mensal: R$ 999,00
   - Preço anual: R$ 9.990,00
   - Metadata: plan = "enterprise"
5. Copie os IDs para `.env.local`
6. Configure webhook:
   - URL: `https://seu-dominio.com/api/webhooks/stripe`
   - Eventos: checkout.session.completed, customer.subscription.*

### ✅ Passo 4: Variáveis de Ambiente

Edite `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Stripe Products
STRIPE_PRODUCT_PRO_ID=prod_xxx
STRIPE_PRODUCT_ENTERPRISE_ID=prod_xxx

# Stripe Prices
STRIPE_PRICE_PRO_MONTHLY_ID=price_xxx
STRIPE_PRICE_PRO_YEARLY_ID=price_xxx
STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=price_xxx
STRIPE_PRICE_ENTERPRISE_YEARLY_ID=price_xxx
```

### ✅ Passo 5: Primeiro Run

```bash
# Instale
npm install

# Rode em dev
npm run dev

# Em outro terminal, rode webhook forwarding
npm run stripe:listen
```

### ✅ Passo 6: Teste o Sistema

1. Acesse http://localhost:3000
2. Vá em /pricing
3. Clique "Assinar Pro"
4. Use cartão de teste: `4242 4242 4242 4242`
5. Veja webhook processar no terminal
6. Verifique subscription criada no Supabase

---

## 🎯 Estrutura de Pastas para o Cursor

Para trabalhar no Cursor, foque nestas pastas:

### 📂 Para Features Novas
```
/app/(dashboard)/          → Novas páginas
/components/               → Novos componentes
/actions/                  → Novas server actions
```

### 📂 Para Modificar UI
```
/components/ui/            → Componentes base
/app/globals.css           → Estilos globais
/tailwind.config.ts        → Config Tailwind
```

### 📂 Para Lógica de Negócio
```
/actions/                  → Server actions
/lib/                      → Utilities
/types/                    → Types TypeScript
```

### 📂 Para Database
```
/supabase/                 → SQL scripts
```

---

## 🛠️ Comandos Úteis

### Desenvolvimento
```bash
npm run dev              # Dev server (http://localhost:3000)
npm run build            # Build produção
npm run start            # Inicia build
npm run lint             # Lint código
npm run type-check       # Checa types
```

### Stripe
```bash
npm run stripe:listen    # Forward webhooks localmente
stripe trigger checkout.session.completed  # Testa evento
```

### Supabase
```bash
# Se usar Supabase CLI local
npm run supabase:start   # Inicia local
npm run supabase:stop    # Para
npm run supabase:reset   # Reset DB
```

---

## 🎨 Como Adicionar Nova Feature

### 1. Feature apenas Pro/Enterprise

```tsx
// app/(dashboard)/nova-feature/page.tsx
import { FeatureGate } from '@/components/subscription/FeatureGate'

export default function NovaFeaturePage() {
  return (
    <FeatureGate feature="nomeFeature">
      <div>Conteúdo da feature</div>
    </FeatureGate>
  )
}
```

### 2. Adicionar Feature no Type

```ts
// types/subscription.types.ts
export interface SubscriptionFeatures {
  // ... existentes
  nomeFeature: boolean,  // ← ADICIONE AQUI
}

export const PLAN_FEATURES: Record<SubscriptionPlan, SubscriptionFeatures> = {
  free: {
    // ...
    nomeFeature: false,
  },
  pro: {
    // ...
    nomeFeature: true,  // ← ADICIONE AQUI
  },
  enterprise: {
    // ...
    nomeFeature: true,
  },
}
```

### 3. Adicionar Nome Legível

```ts
// types/subscription.types.ts
export const FEATURE_NAMES: Record<keyof SubscriptionFeatures, string> = {
  // ... existentes
  nomeFeature: 'Nome Bonito da Feature',
}
```

---

## 🐛 Troubleshooting Comum

### Erro: "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Erro: "Environment variable missing"
- Verifique `.env.local`
- Reinicie o dev server após editar

### Erro: Stripe webhook não funciona
```bash
# Terminal 1: Dev server
npm run dev

# Terminal 2: Webhook forwarding
npm run stripe:listen
```

### Erro: Supabase não conecta
- Verifique URL e keys
- Teste connection no dashboard Supabase
- Verifique RLS policies

### Build falha
```bash
npm run type-check    # Veja erros de tipo
npm run lint          # Veja erros de lint
```

---

## 📱 Próximos Passos

### Desenvolvimento
1. [ ] Criar página de login/registro
2. [ ] Implementar CRUD de encomendas
3. [ ] Adicionar upload de fotos
4. [ ] Criar dashboard de analytics
5. [ ] Implementar notificações

### Produção
1. [ ] Deploy na Vercel
2. [ ] Configurar domínio
3. [ ] Ativar Stripe LIVE mode
4. [ ] Configurar webhook produção
5. [ ] Testar fluxo completo

### Opcional
1. [ ] Adicionar testes (Jest/Vitest)
2. [ ] Configurar CI/CD
3. [ ] Adicionar Sentry (error tracking)
4. [ ] Configurar analytics (PostHog/Mixpanel)
5. [ ] Adicionar feature flags

---

## 📚 Recursos

### Documentação Interna
- [README.md](./README.md) - Overview do projeto
- [ESTRUTURA.md](./ESTRUTURA.md) - Estrutura detalhada
- [docs/SUBSCRIPTION_SYSTEM.md](./docs/SUBSCRIPTION_SYSTEM.md) - Sistema de subscriptions
- [docs/STRIPE_INTEGRATION_GUIDE.md](./docs/STRIPE_INTEGRATION_GUIDE.md) - Setup Stripe

### Documentação Externa
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Stripe Docs](https://stripe.com/docs)
- [Shadcn UI](https://ui.shadcn.com)

### Comunidade
- [Next.js Discord](https://discord.gg/nextjs)
- [Supabase Discord](https://discord.supabase.com)

---

## ✅ Checklist Final

Antes de começar a desenvolver:

- [ ] Projeto rodando em http://localhost:3000
- [ ] Supabase conectado (teste com `select * from subscriptions`)
- [ ] Stripe webhook rodando (`npm run stripe:listen`)
- [ ] Checkout funcionando com cartão teste
- [ ] Documentação lida e entendida
- [ ] VS Code/Cursor configurado

---

**🎉 Tudo pronto! Bora desenvolver!**

---

## 💡 Dicas Pro

1. **Use o Cursor AI**: Pergunte sobre qualquer parte do código
2. **Commit frequente**: Use git para versionar seu progresso
3. **Teste sempre**: Use cartões de teste do Stripe
4. **Leia os logs**: Webhook logs são seu melhor amigo
5. **Documentação**: Todos os guias estão em `/docs`

**Boa sorte! 🚀**
