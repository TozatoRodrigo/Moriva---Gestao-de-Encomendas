# 🎯 Configuração Stripe - Moriva (CONTA CORRETA)

## ✅ Status da Configuração

**Data de Configuração:** 04/12/2025  
**Conta:** LudoConto  
**Account ID:** `acct_1RqI6J0Tz9khDe1D`  
**Modo:** Test Mode (Desenvolvimento)  
**Status:** ✅ Completo e Pronto para Uso

---

## 📦 Produtos Criados

### 1️⃣ Moriva Pro
- **Product ID:** `prod_TXnuSbLsmFoRKM`
- **Descrição:** Plano profissional com recursos avançados para condomínios
- **Tipo:** Service (Assinatura)

#### Preços do Pro:
| Período | Valor | Price ID |
|---------|-------|----------|
| Mensal  | R$ 97,00/mês | `price_1SaiJD0Tz9khDe1DeKODjCnl` |
| Anual   | R$ 970,00/ano | `price_1SaiJM0Tz9khDe1D330hKLv0` |

---

### 2️⃣ Moriva Enterprise
- **Product ID:** `prod_TXnuVtZn1RC6hK`
- **Descrição:** Plano empresarial com recursos ilimitados e suporte prioritário
- **Tipo:** Service (Assinatura)

#### Preços do Enterprise:
| Período | Valor | Price ID |
|---------|-------|----------|
| Mensal  | R$ 297,00/mês | `price_1SaiJN0Tz9khDe1D5uSy8Q27` |
| Anual   | R$ 2.970,00/ano | `price_1SaiJO0Tz9khDe1DAXh1QHHt` |

---

## 🔑 Chaves da API (Test Mode)

### Chave Pública (Frontend)
```
pk_test_51RqI6J0Tz9khDe1DDOtqYQYen1caKDq4Rn407maa1bNYet3oI3WBxA6AHFyIUxTKVy17V6iPghjUAy3RzGWYPcFT00SsQypSIz
```

### Chave Secreta (Backend)
```
sk_test_... (configurada no .env.local)
```

### Conta Stripe
- **Account ID:** `acct_1RqI6J0Tz9khDe1D`
- **Nome da Conta:** LudoConto
- **Expiração das chaves:** 04/03/2026

---

## 🔔 Webhooks (Desenvolvimento Local)

### Como Testar Webhooks Localmente

**Passo 1:** Execute o script de webhook:
```bash
./stripe-webhook-local.sh
```

**Passo 2:** O script irá gerar um `webhook secret` (whsec_...). Copie esse valor.

**Passo 3:** Atualize o `.env.local` com o webhook secret gerado:
```bash
STRIPE_WEBHOOK_SECRET=whsec_SEU_SECRET_AQUI
```

**Passo 4:** Reinicie o servidor Next.js (npm run dev)

### Eventos Monitorados
O webhook `/api/webhooks/stripe` escuta os seguintes eventos:
- `checkout.session.completed` - Quando um pagamento é concluído
- `customer.subscription.created` - Nova assinatura criada
- `customer.subscription.updated` - Assinatura atualizada
- `customer.subscription.deleted` - Assinatura cancelada

---

## 🧪 Como Testar o Stripe

### 1. Testar Checkout (Criar Assinatura)

**a)** Acesse a página de pricing:
```
http://localhost:3000/pricing
```

**b)** Clique em "Assinar" em qualquer plano (Pro ou Enterprise)

**c)** Use os **cartões de teste** do Stripe:
- **Sucesso:** `4242 4242 4242 4242`
- **Requer 3D Secure:** `4000 0027 6000 3184`
- **Falha:** `4000 0000 0000 0002`

**d)** Dados do cartão:
- **Validade:** Qualquer data futura (ex: 12/25)
- **CVC:** Qualquer 3 dígitos (ex: 123)
- **CEP:** Qualquer CEP válido (ex: 01310-100)

### 2. Testar Portal de Gerenciamento

**a)** Após criar uma assinatura, acesse o dashboard:
```
http://localhost:3000/dashboard
```

**b)** Clique em "Gerenciar Assinatura"

**c)** No portal do Stripe, você pode:
- Cancelar a assinatura
- Atualizar o plano
- Ver histórico de pagamentos
- Atualizar método de pagamento

### 3. Testar Feature Gates

**Teste de limite de encomendas:**
```typescript
// Plano Free: até 50 encomendas/mês
// Plano Pro: até 500 encomendas/mês
// Plano Enterprise: ilimitado
```

**Teste de recursos:**
```typescript
// Plano Free: sem analytics, sem QR codes
// Plano Pro: com analytics básico e QR codes
// Plano Enterprise: analytics avançado, notificações WhatsApp
```

---

## 📊 Tabelas no Supabase

### Tabela: `subscriptions`
Armazena as assinaturas dos usuários:
- `user_id` - UUID do usuário
- `stripe_customer_id` - ID do cliente no Stripe
- `stripe_subscription_id` - ID da assinatura no Stripe
- `plan` - Plano atual (free, pro, enterprise)
- `status` - Status da assinatura (active, canceled, etc.)
- `current_period_end` - Data de renovação

### Tabela: `subscription_usage`
Controla o uso de recursos:
- `subscription_id` - Referência à assinatura
- `packages_registered` - Quantidade de encomendas registradas

---

## 🚀 Comandos Úteis

### Verificar produtos criados:
```bash
stripe products list
```

### Verificar preços criados:
```bash
stripe prices list
```

### Testar webhook manualmente:
```bash
stripe trigger checkout.session.completed
```

### Ver logs de eventos:
```bash
stripe events list
```

### Ver qual conta está logada:
```bash
stripe config --list
```

---

## ⚠️ Importante para Produção

Quando for para produção, você precisará:

1. **Ativar modo Live no Stripe:**
   - Completar informações da empresa
   - Configurar conta bancária para recebimentos
   - Passar pela verificação do Stripe

2. **Obter chaves Live:**
   ```bash
   stripe config --list
   ```
   - Usar `live_mode_api_key` e `live_mode_pub_key`

3. **Criar webhook em produção:**
   - No dashboard do Stripe: Developers > Webhooks > Add endpoint
   - URL: `https://SEU_DOMINIO.com/api/webhooks/stripe`
   - Eventos: selecionar os mesmos eventos do webhook local

4. **Atualizar .env.local (ou variáveis de ambiente):**
   ```bash
   STRIPE_SECRET_KEY=sk_live_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_... (do webhook de produção)
   ```

---

## 📚 Links Úteis

- **Dashboard Stripe (Test):** https://dashboard.stripe.com/test/dashboard
- **Documentação:** https://stripe.com/docs
- **Cartões de teste:** https://stripe.com/docs/testing
- **Webhook Testing:** https://dashboard.stripe.com/test/webhooks

---

## ✅ Checklist de Integração

- [x] Stripe CLI instalada
- [x] Login realizado no Stripe (conta LudoConto)
- [x] Produtos criados (Pro e Enterprise)
- [x] Preços criados (mensais e anuais)
- [x] Chaves da API configuradas no .env.local
- [x] Webhook local configurado (script criado)
- [x] API routes para webhooks criadas
- [x] Tabelas no Supabase criadas
- [x] Server actions para checkout criadas
- [x] Componentes de UI para pricing criados
- [x] Feature gates implementados

---

## 🔄 Histórico de Mudanças

### 04/12/2025 - Reconfiguração com Conta Correta
- ✅ Logout da conta incorreta
- ✅ Login na conta LudoConto (acct_1RqI6J0Tz9khDe1D)
- ✅ Produtos recriados
- ✅ Preços recriados
- ✅ .env.local atualizado
- ✅ Documentação atualizada

---

**🎉 Configuração concluída na CONTA CORRETA! O Stripe está pronto para uso em desenvolvimento.**

Para iniciar os testes, execute:
```bash
./start-dev.sh
```

E em outro terminal:
```bash
./stripe-webhook-local.sh
```

