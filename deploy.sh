#!/bin/bash

# Script automatizado para deploy do Moriva na Vercel
# Executa verificações e deploy

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                                                              ║"
echo "║  🚀 DEPLOY MORIVA NA VERCEL                                 ║"
echo "║                                                              ║"
echo "║  Versão: 2.0.0                                               ║"
echo "║  Plataforma: Vercel + Next.js 14                             ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para verificar comandos
check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✅${NC} $1 instalado"
        return 0
    else
        echo -e "${RED}❌${NC} $1 não encontrado"
        return 1
    fi
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 VERIFICANDO PRÉ-REQUISITOS..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Verificar Node.js
if check_command "node"; then
    NODE_VERSION=$(node -v)
    echo "   Versão: $NODE_VERSION"
else
    echo -e "${RED}❌ Node.js não está instalado!${NC}"
    echo "   Instale em: https://nodejs.org"
    exit 1
fi
echo ""

# Verificar npm
if check_command "npm"; then
    NPM_VERSION=$(npm -v)
    echo "   Versão: $NPM_VERSION"
else
    echo -e "${RED}❌ npm não está instalado!${NC}"
    exit 1
fi
echo ""

# Verificar Vercel CLI
if check_command "vercel"; then
    VERCEL_VERSION=$(vercel -v)
    echo "   Versão: $VERCEL_VERSION"
else
    echo -e "${YELLOW}⚠️  Vercel CLI não encontrada. Instalando...${NC}"
    npm install -g vercel@latest
    echo -e "${GREEN}✅ Vercel CLI instalada!${NC}"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔍 VERIFICANDO PROJETO..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json não encontrado!${NC}"
    echo "   Execute este script na raiz do projeto Moriva"
    exit 1
fi
echo -e "${GREEN}✅${NC} package.json encontrado"

# Verificar next.config.js
if [ ! -f "next.config.js" ]; then
    echo -e "${RED}❌ next.config.js não encontrado!${NC}"
    exit 1
fi
echo -e "${GREEN}✅${NC} next.config.js encontrado"

# Verificar .env.local
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  .env.local não encontrado${NC}"
    echo "   Você precisará configurar variáveis na Vercel"
else
    echo -e "${GREEN}✅${NC} .env.local encontrado"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔨 EXECUTANDO BUILD LOCAL (teste)..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Build local para verificar erros
echo "Executando: npm run build"
echo ""

if npm run build; then
    echo ""
    echo -e "${GREEN}✅ Build local concluído com sucesso!${NC}"
else
    echo ""
    echo -e "${RED}❌ Build falhou!${NC}"
    echo "   Corrija os erros antes de fazer deploy"
    exit 1
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 ESCOLHA O TIPO DE DEPLOY:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. Deploy de Preview (teste)"
echo "2. Deploy de Produção"
echo "3. Cancelar"
echo ""
read -p "Digite sua escolha (1, 2 ou 3): " choice

case $choice in
    1)
        echo ""
        echo -e "${YELLOW}📦 Iniciando deploy de PREVIEW...${NC}"
        echo ""
        vercel
        ;;
    2)
        echo ""
        echo -e "${GREEN}🚀 Iniciando deploy de PRODUÇÃO...${NC}"
        echo ""
        vercel --prod
        ;;
    3)
        echo ""
        echo -e "${YELLOW}❌ Deploy cancelado${NC}"
        exit 0
        ;;
    *)
        echo ""
        echo -e "${RED}❌ Opção inválida${NC}"
        exit 1
        ;;
esac

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ DEPLOY CONCLUÍDO!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo ""
echo "1. ✅ Acesse a URL fornecida pela Vercel"
echo "2. ✅ Configure variáveis de ambiente (se ainda não fez)"
echo "3. ✅ Configure webhook do Stripe:"
echo "   https://dashboard.stripe.com/test/webhooks"
echo "   URL: https://SEU_DOMINIO.vercel.app/api/webhooks/stripe"
echo "4. ✅ Teste o site completo"
echo "5. ✅ Compartilhe com usuários piloto!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📚 Documentação completa: GUIA_DEPLOY_VERCEL.md"
echo ""
echo "🎉 Parabéns! Moriva está no ar!"
echo ""

