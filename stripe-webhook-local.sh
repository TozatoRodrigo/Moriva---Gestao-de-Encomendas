#!/bin/bash

# Script para executar o Stripe Webhook em modo de desenvolvimento local
# Este script inicia o listener de webhooks do Stripe e encaminha os eventos
# para o endpoint local http://localhost:3000/api/webhooks/stripe

echo "🚀 Iniciando Stripe Webhook Listener..."
echo ""
echo "📌 Conta: LudoConto (acct_1RqI6J0Tz9khDe1D)"
echo ""
echo "📌 Este script irá:"
echo "   1. Escutar eventos do Stripe"
echo "   2. Encaminhar para: http://localhost:3000/api/webhooks/stripe"
echo "   3. Gerar um webhook secret temporário"
echo ""
echo "⚠️  IMPORTANTE: Copie o webhook secret (whsec_...) e atualize no .env.local"
echo ""

stripe listen --forward-to localhost:3000/api/webhooks/stripe

