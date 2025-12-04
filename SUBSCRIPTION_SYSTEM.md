# 🔐 Sistema de Controle de Features por Plano

## 📋 Visão Geral

Este sistema controla o acesso às funcionalidades do aplicativo baseado no plano de assinatura do usuário. Oferece três planos: **Free**, **Pro** e **Enterprise**, cada um com features e limites específicos.

---

## 🎯 Planos Disponíveis

### 🆓 Plano Free (Básico)

**Preço:** Grátis
**Ideal para:** Condomínios pequenos (até 50 unidades)

**Limites:**
- ✅ 50 unidades máximas
- ✅ 100 encomendas/mês
- ✅ 1 GB de armazenamento
- ✅ 2 usuários simultâneos
- ✅ Histórico de 30 dias

**Features Incluídas:**
- ✅ Registro manual de encomendas
- ✅ Upload de fotos
- ✅ Notificações por email
- ❌ OCR Auto-fill
- ❌ QR Code dinâmico
- ❌ Analytics avançado

---

### 💎 Plano Pro

**Preço:** R$ 299/mês ou R$ 2.990/ano
**Ideal para:** Condomínios médios (até 200 unidades)

**Limites:**
- ✅ 200 unidades máximas
- ✅ 1.000 encomendas/mês
- ✅ 10 GB de armazenamento
- ✅ 10 usuários simultâneos
- ✅ 10.000 chamadas API/mês
- ✅ Histórico ilimitado

**Features Incluídas:**
- ✅ **Todas do Free +**
- ✅ OCR Auto-preenchimento
- ✅ QR Code dinâmico
- ✅ Push notifications
- ✅ SMS notifications
- ✅ WhatsApp notifications
- ✅ Analytics avançado
- ✅ Acesso API
- ✅ Importação em lote
- ✅ Marca personalizada

---

### 👑 Plano Enterprise

**Preço:** Customizado
**Ideal para:** Múltiplos condomínios / Administradoras

**Limites:**
- ✅ Unidades ilimitadas
- ✅ Encomendas ilimitadas
- ✅ Armazenamento ilimitado
- ✅ Usuários ilimitados
- ✅ Chamadas API ilimitadas
- ✅ Histórico ilimitado

**Features Incluídas:**
- ✅ **Todas do Pro +**
- ✅ Múltiplos condomínios
- ✅ White label
- ✅ Integração ERP
- ✅ Armários inteligentes (IoT)
- ✅ Auditoria blockchain
- ✅ Suporte dedicado 24/7
- ✅ SLA 99.9% garantido
- ✅ Integrações customizadas

---

## 🛠️ Implementação Técnica

### 1. Estrutura do Banco de Dados

#### Tabela `subscriptions`
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  condo_id UUID NOT NULL,
  plan TEXT CHECK (plan IN ('free', 'pro', 'enterprise')),
  status TEXT CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'unpaid')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  limits JSONB,
  features JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Tabela `subscription_usage`
```sql
CREATE TABLE subscription_usage (
  id UUID PRIMARY KEY,
  subscription_id UUID REFERENCES subscriptions(id),
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  packages_count INTEGER DEFAULT 0,
  storage_used_gb DECIMAL(10, 2) DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  api_calls INTEGER DEFAULT 0
);
```

---

## 💻 Como Usar no Código

### 1. Proteger Features com FeatureGate

```tsx
import { FeatureGate } from '@/components/subscription/FeatureGate'

export function MyComponent() {
  return (
    <FeatureGate feature="ocrAutoFill">
      {/* Conteúdo só aparece se o usuário tem acesso */}
      <OCRScanner />
    </FeatureGate>
  )
}
```

**Propriedades do FeatureGate:**
- `feature`: Nome da feature a verificar
- `children`: Conteúdo a mostrar se tiver acesso
- `fallback`: Conteúdo alternativo (opcional)
- `showUpgrade`: Mostrar prompt de upgrade (padrão: true)

---

### 2. Verificar Limite de Uso

```tsx
import { UsageLimitAlert } from '@/components/subscription/UsageLimitAlert'

export function Dashboard() {
  return (
    <div>
      {/* Mostra alerta se próximo/acima do limite */}
      <UsageLimitAlert limitType="packages" />
      
      {/* Ou mostra sempre */}
      <UsageLimitAlert limitType="storage" showIfOk />
    </div>
  )
}
```

**Tipos de Limite:**
- `packages`: Encomendas por mês
- `storage`: GB de armazenamento
- `users`: Usuários ativos
- `apiCalls`: Chamadas de API por mês

---

### 3. Usar Hook useSubscription

```tsx
'use client'

import { useSubscription } from '@/hooks/useSubscription'

export function MyComponent() {
  const { subscription, usage, hasFeature } = useSubscription()
  
  // Verifica feature
  const canUseOCR = hasFeature('ocrAutoFill')
  
  // Acessa dados da subscription
  const planName = subscription?.plan // 'free' | 'pro' | 'enterprise'
  const packagesUsed = usage?.packagesThisMonth || 0
  
  return (
    <div>
      <p>Plano: {planName}</p>
      <p>Encomendas este mês: {packagesUsed}</p>
      {canUseOCR && <OCRButton />}
    </div>
  )
}
```

---

### 4. Verificar Limite Antes de Ação

```tsx
// actions/package-actions.ts
'use server'

import { checkUsageLimit, incrementUsage } from '@/actions/subscription-actions'

export async function createPackage(data: PackageData) {
  // Verifica se pode criar mais encomendas
  const { allowed } = await checkUsageLimit('packages')
  
  if (!allowed) {
    return { 
      error: 'Limite de encomendas atingido. Faça upgrade para continuar.' 
    }
  }
  
  // Cria a encomenda
  const package = await db.insert(...)
  
  // Incrementa contador de uso
  await incrementUsage('packages', 1)
  
  return { data: package }
}
```

---

### 5. Fazer Upgrade de Plano

```tsx
'use client'

import { upgradePlan } from '@/actions/subscription-actions'

export function UpgradeButton() {
  const handleUpgrade = async () => {
    const result = await upgradePlan('pro')
    
    if (result.success) {
      toast.success('Upgrade realizado com sucesso!')
    } else {
      toast.error(result.error)
    }
  }
  
  return (
    <button onClick={handleUpgrade}>
      Fazer Upgrade para Pro
    </button>
  )
}
```

---

## 🎨 Componentes Visuais

### FeatureGate com Prompt de Upgrade

Quando o usuário não tem acesso, o FeatureGate mostra automaticamente um card bonito:

```
┌─────────────────────────────────────┐
│ 🔒  Feature Premium                 │
│     Disponível no plano Pro         │
├─────────────────────────────────────┤
│ ⚡ OCR Auto-preenchimento           │
│ IA extrai automaticamente dados     │
│ da etiqueta em segundos             │
│                                     │
│ [✨ Fazer Upgrade] [Ver Planos]    │
│                                     │
│ ✨ Teste grátis por 14 dias        │
└─────────────────────────────────────┘
```

### UsageLimitAlert

Mostra progresso visual do uso:

```
┌─────────────────────────────────────┐
│ ⚠️  Próximo ao Limite               │
├─────────────────────────────────────┤
│ 85 de 100 encomendas         85%    │
│ [████████████░░░░]                  │
│                                     │
│ Você está próximo do limite.        │
│ [Ver Planos]                        │
└─────────────────────────────────────┘
```

---

## 🔧 Funções Úteis

### Server Actions

```typescript
// Buscar subscription atual
const { data } = await getCurrentSubscription()

// Verificar acesso a feature
const hasAccess = await hasFeatureAccess('dynamicQRCode')

// Verificar limite
const { allowed, current, limit } = await checkUsageLimit('packages')

// Incrementar uso
await incrementUsage('packages', 1)
await incrementUsage('storage', 0.5) // 500MB

// Fazer upgrade
await upgradePlan('pro')

// Cancelar subscription
await cancelSubscription()
```

### Funções SQL

```sql
-- Verificar se usuário tem feature
SELECT has_feature('user-uuid', 'ocrAutoFill');

-- Pegar subscription ativa
SELECT * FROM get_active_subscription('user-uuid');

-- Verificar limite
SELECT check_usage_limit('subscription-uuid', 'maxPackagesPerMonth', 85);
```

---

## 📊 Fluxo de Uso

### 1. Novo Usuário
```
Registra → Subscription FREE criada automaticamente → 14 dias trial
```

### 2. Criação de Encomenda
```
Usuário clica "Criar" →
Verifica limite (checkUsageLimit) →
Se OK: Cria encomenda →
Incrementa uso (incrementUsage) →
Sucesso!

Se limite atingido:
Mostra prompt de upgrade →
Redireciona para /pricing
```

### 3. Feature Bloqueada
```
Usuário tenta usar OCR →
FeatureGate verifica acesso →
Não tem Pro:
  Mostra card de upgrade →
  [Fazer Upgrade] → /pricing

Tem Pro:
  Renderiza <OCRScanner />
```

---

## 🚨 Tratamento de Erros

### Limite Atingido
```typescript
if (!allowed) {
  toast.error(
    'Limite atingido',
    'Você atingiu o limite de encomendas do seu plano. Faça upgrade para continuar.'
  )
  // Opcional: redirecionar para pricing
  router.push('/pricing')
}
```

### Feature Bloqueada
O `FeatureGate` já trata automaticamente, mostrando o prompt de upgrade.

### Subscription Inválida
```typescript
const { data: subscription } = await getCurrentSubscription()

if (!subscription) {
  // Subscription não encontrada ou inativa
  redirect('/onboarding/subscription')
}
```

---

## 🔐 Segurança (RLS Policies)

✅ Usuários só veem suas próprias subscriptions
✅ Apenas admins podem criar/deletar subscriptions
✅ Usuários não podem alterar plan/limits/features diretamente
✅ Apenas metadata pode ser alterada pelo usuário

---

## 📈 Monitoramento

### View subscription_with_usage
```sql
-- Mostra subscription + uso atual em uma query
SELECT * FROM subscription_with_usage 
WHERE user_id = 'user-uuid';
```

Retorna:
- Todos os dados da subscription
- Uso atual do mês
- Porcentagem de uso de cada limite

---

## 🎯 Melhores Práticas

1. **Sempre verifique limites antes de ações críticas**
   ```tsx
   const { allowed } = await checkUsageLimit('packages')
   if (!allowed) return { error: 'Limite atingido' }
   ```

2. **Use FeatureGate para UI condicional**
   ```tsx
   <FeatureGate feature="ocrAutoFill">
     <OCRScanner />
   </FeatureGate>
   ```

3. **Incremente uso após ação bem-sucedida**
   ```tsx
   await createPackage(data)
   await incrementUsage('packages', 1)
   ```

4. **Mostre progresso de uso no dashboard**
   ```tsx
   <UsageDashboard />
   ```

5. **Trate erros gracefully**
   ```tsx
   if (result.error) {
     toast.error(result.error)
     return
   }
   ```

---

## 🧪 Testes

### Testar Limite
```typescript
// Criar 100 encomendas (limite do free)
for (let i = 0; i < 100; i++) {
  await createPackage(...)
}

// Próxima deve falhar
const result = await createPackage(...)
expect(result.error).toBe('Limite atingido')
```

### Testar Feature Gate
```typescript
// User com plano Free
render(<FeatureGate feature="ocrAutoFill"><OCR /></FeatureGate>)

// Não deve renderizar OCR
expect(screen.queryByText('OCR Scanner')).not.toBeInTheDocument()

// Deve mostrar upgrade prompt
expect(screen.getByText('Fazer Upgrade')).toBeInTheDocument()
```

---

## 📞 Suporte

Para dúvidas sobre implementação:
- 📖 Ver exemplos em `/app/(dashboard)/encomendas/example-with-gates.tsx`
- 🔍 Ver tipos em `/types/subscription.types.ts`
- ⚙️ Ver actions em `/actions/subscription-actions.ts`

---

**Sistema desenvolvido para máxima flexibilidade e escalabilidade! 🚀**
