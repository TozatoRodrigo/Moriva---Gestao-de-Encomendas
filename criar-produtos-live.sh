#!/bin/bash

# Script para criar produtos MORIVA em LIVE MODE (Produção)
# Execute este script DEPOIS que sua conta Stripe for ativada

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                                                              ║"
echo "║  🚀 CRIANDO PRODUTOS EM LIVE MODE (PRODUÇÃO)                ║"
echo "║                                                              ║"
echo "║  Conta: LudoConto (acct_1RqI6J0Tz9khDe1D)                   ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Verificar se está logado
echo "🔍 Verificando autenticação Stripe..."
if ! stripe config --list > /dev/null 2>&1; then
    echo "❌ Erro: Você não está logado no Stripe CLI!"
    echo "   Execute: stripe login"
    exit 1
fi

# Verificar conta
ACCOUNT_ID=$(stripe config --list | grep account_id | awk -F"'" '{print $2}')
echo "✅ Conta logada: $ACCOUNT_ID"
echo ""

# Avisar sobre Live Mode
echo "⚠️  ATENÇÃO: Este script criará produtos em LIVE MODE (PRODUÇÃO)"
echo "   • Os produtos serão REAIS"
echo "   • Aparecerão para clientes reais"
echo "   • Processarão pagamentos reais"
echo ""
read -p "   Deseja continuar? (Digite 'SIM' para confirmar): " confirmacao

if [ "$confirmacao" != "SIM" ]; then
    echo "❌ Operação cancelada."
    exit 0
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📦 CRIANDO PRODUTOS EM LIVE MODE..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Criar produto Pro
echo "🔷 Criando MORIVA PRO..."
PRODUCT_PRO=$(stripe products create --live \
  --name="Moriva Pro" \
  --description="Plano profissional com recursos avançados para condomínios" \
  --format=json 2>&1)

if echo "$PRODUCT_PRO" | grep -q "error"; then
    echo "❌ ERRO ao criar produto Pro:"
    echo "$PRODUCT_PRO"
    echo ""
    echo "⚠️  Possíveis causas:"
    echo "   1. Conta ainda não foi totalmente ativada"
    echo "   2. Usando Restricted Key ao invés de Secret Key"
    echo "   3. Permissões insuficientes"
    echo ""
    echo "📋 Solução:"
    echo "   1. Verifique se completou TODA a ativação da conta"
    echo "   2. Aguarde e-mail de confirmação do Stripe"
    echo "   3. Obtenha a Secret Key (sk_live_...) em:"
    echo "      https://dashboard.stripe.com/apikeys"
    echo "   4. Execute novamente: stripe login"
    exit 1
fi

PRODUCT_PRO_ID=$(echo "$PRODUCT_PRO" | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "✅ Produto Pro criado: $PRODUCT_PRO_ID"
echo ""

# Criar produto Enterprise
echo "🔷 Criando MORIVA ENTERPRISE..."
PRODUCT_ENTERPRISE=$(stripe products create --live \
  --name="Moriva Enterprise" \
  --description="Plano empresarial com recursos ilimitados e suporte prioritário" \
  --format=json 2>&1)

PRODUCT_ENTERPRISE_ID=$(echo "$PRODUCT_ENTERPRISE" | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "✅ Produto Enterprise criado: $PRODUCT_ENTERPRISE_ID"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💰 CRIANDO PREÇOS EM LIVE MODE..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Preço Pro Mensal
echo "💰 Criando PREÇO PRO MENSAL (R$ 97/mês)..."
PRICE_PRO_MONTHLY=$(stripe prices create --live \
  -d product=$PRODUCT_PRO_ID \
  -d unit_amount=9700 \
  -d currency=brl \
  -d "recurring[interval]"=month \
  -d nickname="Pro Mensal" \
  --format=json 2>&1)

PRICE_PRO_MONTHLY_ID=$(echo "$PRICE_PRO_MONTHLY" | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "✅ Preço criado: $PRICE_PRO_MONTHLY_ID"
echo ""

# Preço Pro Anual
echo "💰 Criando PREÇO PRO ANUAL (R$ 970/ano)..."
PRICE_PRO_YEARLY=$(stripe prices create --live \
  -d product=$PRODUCT_PRO_ID \
  -d unit_amount=97000 \
  -d currency=brl \
  -d "recurring[interval]"=year \
  -d nickname="Pro Anual" \
  --format=json 2>&1)

PRICE_PRO_YEARLY_ID=$(echo "$PRICE_PRO_YEARLY" | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "✅ Preço criado: $PRICE_PRO_YEARLY_ID"
echo ""

# Preço Enterprise Mensal
echo "💰 Criando PREÇO ENTERPRISE MENSAL (R$ 297/mês)..."
PRICE_ENTERPRISE_MONTHLY=$(stripe prices create --live \
  -d product=$PRODUCT_ENTERPRISE_ID \
  -d unit_amount=29700 \
  -d currency=brl \
  -d "recurring[interval]"=month \
  -d nickname="Enterprise Mensal" \
  --format=json 2>&1)

PRICE_ENTERPRISE_MONTHLY_ID=$(echo "$PRICE_ENTERPRISE_MONTHLY" | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "✅ Preço criado: $PRICE_ENTERPRISE_MONTHLY_ID"
echo ""

# Preço Enterprise Anual
echo "💰 Criando PREÇO ENTERPRISE ANUAL (R$ 2.970/ano)..."
PRICE_ENTERPRISE_YEARLY=$(stripe prices create --live \
  -d product=$PRODUCT_ENTERPRISE_ID \
  -d unit_amount=297000 \
  -d currency=brl \
  -d "recurring[interval]"=year \
  -d nickname="Enterprise Anual" \
  --format=json 2>&1)

PRICE_ENTERPRISE_YEARLY_ID=$(echo "$PRICE_ENTERPRISE_YEARLY" | grep '"id"' | head -1 | awk -F'"' '{print $4}')
echo "✅ Preço criado: $PRICE_ENTERPRISE_YEARLY_ID"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📝 RESUMO DOS IDs CRIADOS (LIVE MODE):"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📦 PRODUTOS:"
echo "   Moriva Pro: $PRODUCT_PRO_ID"
echo "   Moriva Enterprise: $PRODUCT_ENTERPRISE_ID"
echo ""
echo "💰 PREÇOS:"
echo "   Pro Mensal: $PRICE_PRO_MONTHLY_ID"
echo "   Pro Anual: $PRICE_PRO_YEARLY_ID"
echo "   Enterprise Mensal: $PRICE_ENTERPRISE_MONTHLY_ID"
echo "   Enterprise Anual: $PRICE_ENTERPRISE_YEARLY_ID"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔑 CHAVES DA API (LIVE MODE):"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Obtenha suas chaves Live em:"
echo "https://dashboard.stripe.com/apikeys"
echo ""
echo "Você precisará de:"
echo "   • Secret Key (sk_live_...)"
echo "   • Publishable Key (pk_live_...)"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ PRÓXIMOS PASSOS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. ATUALIZAR .env (ou variáveis de ambiente da Vercel):"
echo ""
echo "   STRIPE_SECRET_KEY=sk_live_..."
echo "   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_..."
echo "   STRIPE_PRODUCT_PRO_ID=$PRODUCT_PRO_ID"
echo "   STRIPE_PRODUCT_ENTERPRISE_ID=$PRODUCT_ENTERPRISE_ID"
echo "   STRIPE_PRICE_PRO_MONTHLY_ID=$PRICE_PRO_MONTHLY_ID"
echo "   STRIPE_PRICE_PRO_YEARLY_ID=$PRICE_PRO_YEARLY_ID"
echo "   STRIPE_PRICE_ENTERPRISE_MONTHLY_ID=$PRICE_ENTERPRISE_MONTHLY_ID"
echo "   STRIPE_PRICE_ENTERPRISE_YEARLY_ID=$PRICE_ENTERPRISE_YEARLY_ID"
echo ""
echo "2. CONFIGURAR WEBHOOK DE PRODUÇÃO:"
echo "   • Acesse: https://dashboard.stripe.com/webhooks"
echo "   • Mude para Live Mode"
echo "   • Adicione endpoint: https://SEU_DOMINIO.com/api/webhooks/stripe"
echo "   • Selecione eventos:"
echo "     - checkout.session.completed"
echo "     - customer.subscription.created"
echo "     - customer.subscription.updated"
echo "     - customer.subscription.deleted"
echo "   • Copie o Webhook Secret (whsec_...)"
echo "   • Atualize: STRIPE_WEBHOOK_SECRET=whsec_..."
echo ""
echo "3. TESTAR EM PRODUÇÃO:"
echo "   • Use cartão real com valor pequeno"
echo "   • Verifique webhook funcionando"
echo "   • Confirme atualização no Supabase"
echo ""
echo "4. LIBERAR PARA CLIENTES:"
echo "   • Tudo testado e funcionando ✅"
echo "   • Lançamento! 🚀"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 PRODUTOS CRIADOS COM SUCESSO EM LIVE MODE!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Salve os IDs acima em um local seguro!"
echo ""

