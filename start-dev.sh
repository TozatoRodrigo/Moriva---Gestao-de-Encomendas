#!/bin/bash

# Script para iniciar o ambiente de desenvolvimento do Moriva
# Executa o servidor Next.js e o listener de webhooks do Stripe simultaneamente

echo "🚀 Iniciando Moriva - Ambiente de Desenvolvimento"
echo ""
echo "📋 Verificando configurações..."

# Verificar se .env.local existe
if [ ! -f .env.local ]; then
    echo "❌ Erro: Arquivo .env.local não encontrado!"
    echo "   Crie o arquivo .env.local com as credenciais necessárias."
    exit 1
fi

# Verificar se node_modules existe
if [ ! -d node_modules ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

echo ""
echo "✅ Configurações verificadas!"
echo ""
echo "🔹 Conta Stripe: LudoConto (acct_1RqI6J0Tz9khDe1D)"
echo "🌐 Servidor Next.js: http://localhost:3000"
echo "🔔 Stripe Webhook: Será iniciado em outro terminal"
echo ""
echo "⚠️  IMPORTANTE:"
echo "   1. Este terminal irá executar o servidor Next.js"
echo "   2. Abra OUTRO terminal e execute: ./stripe-webhook-local.sh"
echo "   3. Copie o webhook secret (whsec_...) e atualize no .env.local"
echo ""
echo "📌 Páginas disponíveis:"
echo "   • Home: http://localhost:3000"
echo "   • Login: http://localhost:3000/auth/login"
echo "   • Registro: http://localhost:3000/auth/register"
echo "   • Pricing: http://localhost:3000/pricing"
echo "   • Dashboard: http://localhost:3000/dashboard"
echo "   • Encomendas: http://localhost:3000/encomendas"
echo "   • Analytics: http://localhost:3000/analytics"
echo ""
echo "🧪 Cartão de teste Stripe: 4242 4242 4242 4242"
echo ""
echo "Pressione Ctrl+C para parar o servidor"
echo ""
echo "─────────────────────────────────────────────────"
echo ""

# Iniciar o servidor Next.js
npm run dev

