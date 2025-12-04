# 🚀 Como Ativar Live Mode (Produção) no Stripe

## ⚠️ Situação Atual

**Status:** Live Mode **não está totalmente ativado**  
**Motivo:** Conta usando **Restricted Key** (`rk_live_...`)  
**Necessário:** **Secret Key** completa (`sk_live_...`) para criar produtos

---

## 📋 O Que Você Precisa Fazer

Para criar produtos em **Live Mode** (produção), você precisa **ativar sua conta Stripe** completamente.

---

## ✅ Passo a Passo para Ativar Live Mode

### 1. Completar Informações da Empresa

1. **Acesse:** https://dashboard.stripe.com/settings/business
2. **Preencha:**
   - Nome legal da empresa
   - CNPJ
   - Endereço completo
   - Telefone
   - Tipo de negócio
   - Site (pode usar o futuro domínio)

### 2. Informações Bancárias

1. **Acesse:** https://dashboard.stripe.com/settings/payouts
2. **Configure:**
   - Banco
   - Agência
   - Conta corrente
   - Titular da conta

### 3. Verificação de Identidade

1. **Acesse:** https://dashboard.stripe.com/settings/identity
2. **Envie:**
   - Documento de identidade (RG ou CNH)
   - Selfie segurando o documento
   - Comprovante de endereço

### 4. Ativar Pagamentos

1. **Acesse:** https://dashboard.stripe.com/settings/payments
2. **Ative:**
   - Cartões de crédito/débito
   - PIX (recomendado para Brasil)
   - Boleto (opcional)

---

## 🔑 Como Obter Secret Key (sk_live_...)

Após completar a ativação:

1. **Acesse:** https://dashboard.stripe.com/apikeys
2. **Certifique-se:** de estar em **Live Mode** (toggle no canto superior direito)
3. **Clique em:** "Create secret key" ou "Reveal live key token"
4. **Copie:** a chave que começa com `sk_live_...`

---

## 🚀 Criar Produtos em Live Mode (Após Ativação)

Quando tiver a Secret Key completa:

### Via Dashboard (Mais Fácil)

1. **Acesse:** https://dashboard.stripe.com/products
2. **Mude para:** Live Mode (toggle superior direito)
3. **Clique:** "+ New" ou "Create product"
4. **Preencha:**
   - Name: "Moriva Pro"
   - Description: "Plano profissional com recursos avançados para condomínios"
5. **Adicione preço:**
   - Recurring: Monthly
   - Price: R$ 97,00
6. **Clique:** "Save product"
7. **Repita** para preço anual e produto Enterprise

### Via CLI (Após ter sk_live_...)

```bash
# Relogar com a secret key completa
stripe login

# Criar produto Pro em Live Mode
stripe products create --live \
  --name="Moriva Pro" \
  --description="Plano profissional com recursos avançados para condomínios"

# Criar preços Pro
stripe prices create --live \
  -d product=prod_XXXXX \
  -d unit_amount=9700 \
  -d currency=brl \
  -d "recurring[interval]"=month \
  -d nickname="Pro Mensal"

# E assim por diante...
```

---

## ⏱️ Tempo de Ativação

- **Informações básicas:** Imediato
- **Verificação de identidade:** 1-2 dias úteis
- **Verificação bancária:** 2-3 dias úteis
- **Ativação completa:** 3-5 dias úteis

---

## 📊 Diferenças: Test vs Live Mode

| Item | Test Mode | Live Mode |
|------|-----------|-----------|
| **Chave** | rk_test_... / sk_test_... | rk_live_... / sk_live_... |
| **Cartões** | Teste (4242...) | Reais |
| **Pagamentos** | Simulados | Reais |
| **Produtos** | ✅ Criados | ⏳ Aguardando ativação |
| **Taxas** | Nenhuma | 3,99% + R$ 0,50 |
| **Saques** | N/A | Para conta bancária |
| **Status** | ✅ Ativo | ⏳ Pendente |

---

## 🎯 Enquanto Aguarda Ativação

Você **pode e deve** continuar trabalhando em **Test Mode**:

### ✅ O Que Funciona em Test Mode

- ✅ Criar e testar produtos
- ✅ Testar fluxo de checkout
- ✅ Testar webhooks
- ✅ Testar assinaturas
- ✅ Testar cancelamentos
- ✅ Desenvolver toda a aplicação
- ✅ Fazer todos os testes

### ❌ O Que NÃO Funciona em Test Mode

- ❌ Receber pagamentos reais
- ❌ Cobrar cartões de crédito reais
- ❌ Transferir dinheiro para conta bancária
- ❌ Usar em produção com clientes reais

---

## 💡 Recomendação

### Para Desenvolvimento (Agora)
```bash
# Continue usando Test Mode
./start-dev.sh
./stripe-webhook-local.sh

# Teste tudo em: http://localhost:3000
# Use cartão: 4242 4242 4242 4242
```

### Para Produção (Depois da Ativação)
```bash
# Quando Live Mode estiver ativo:
1. Criar produtos em Live Mode (via dashboard ou CLI)
2. Atualizar .env com chaves Live
3. Configurar webhook de produção
4. Deploy na Vercel/outro servidor
5. Testar com cartão real (pequeno valor)
6. Liberar para clientes
```

---

## 📝 Checklist de Ativação

Marque conforme você completa:

- [ ] Informações da empresa preenchidas
- [ ] Dados bancários configurados
- [ ] Documentos de identidade enviados
- [ ] Comprovante de endereço enviado
- [ ] Aguardando verificação do Stripe
- [ ] Conta ativada (recebeu e-mail de confirmação)
- [ ] Secret Key (sk_live_...) obtida
- [ ] Produtos criados em Live Mode
- [ ] Webhook de produção configurado
- [ ] Variáveis de ambiente atualizadas

---

## 🆘 Problemas Comuns

### "Minha conta não foi ativada ainda"
**Solução:** Verifique o e-mail cadastrado. O Stripe envia atualizações sobre a verificação. Se passou mais de 5 dias, entre em contato com o suporte.

### "Falta algum documento"
**Solução:** Acesse https://dashboard.stripe.com e veja os alertas no topo da página. Eles indicam o que está faltando.

### "Não consigo adicionar conta bancária"
**Solução:** Verifique se:
- CNPJ está correto
- Conta é corrente (não poupança)
- Banco está na lista suportada
- Dados estão exatamente como no banco

### "Quanto tempo demora?"
**Solução:** Normalmente 3-5 dias úteis. Para acelerar:
- Preencha TUDO de uma vez
- Use documentos claros e legíveis
- Responda rápido aos e-mails do Stripe

---

## 📞 Contato Stripe

**Suporte Brasil:**
- **E-mail:** support@stripe.com
- **Chat:** Disponível no dashboard (canto inferior direito)
- **Documentação:** https://stripe.com/docs
- **Status:** https://status.stripe.com

---

## 🎯 Próximos Passos

### Agora (Enquanto Aguarda)
1. ✅ Continue desenvolvendo em Test Mode
2. ✅ Complete a ativação da conta Stripe
3. ✅ Teste TODAS as funcionalidades
4. ✅ Prepare o deploy (Vercel/outro)

### Depois (Conta Ativada)
1. ⏳ Obter Secret Key Live (sk_live_...)
2. ⏳ Criar produtos em Live Mode
3. ⏳ Configurar webhook de produção
4. ⏳ Atualizar variáveis de ambiente
5. ⏳ Deploy e testes finais
6. ⏳ Lançamento!

---

## 📚 Links Úteis

| Página | URL |
|--------|-----|
| Ativação da Conta | https://dashboard.stripe.com/account/onboarding |
| Configurações Empresa | https://dashboard.stripe.com/settings/business |
| Dados Bancários | https://dashboard.stripe.com/settings/payouts |
| API Keys | https://dashboard.stripe.com/apikeys |
| Verificação | https://dashboard.stripe.com/settings/identity |
| Suporte | https://support.stripe.com |

---

## ✅ Status Atual do Projeto

### Test Mode (Desenvolvimento)
- ✅ **Totalmente configurado**
- ✅ 2 produtos criados
- ✅ 4 preços criados
- ✅ Pronto para desenvolvimento
- ✅ Pronto para testes

### Live Mode (Produção)
- ⏳ **Aguardando ativação da conta**
- ⏳ Completar informações no Stripe
- ⏳ Aguardar verificação (3-5 dias)
- ⏳ Criar produtos após ativação
- ⏳ Deploy após produtos criados

---

## 🎊 Conclusão

**Para continuar trabalhando AGORA:**
- ✅ Use **Test Mode** (já está tudo funcionando!)
- ✅ Desenvolva e teste sua aplicação completa
- ✅ Execute: `./start-dev.sh`

**Para produção:**
- ⏳ Complete a ativação da conta Stripe
- ⏳ Aguarde aprovação (3-5 dias)
- ⏳ Depois crie produtos em Live Mode

**O importante:** Você pode continuar trabalhando normalmente em Test Mode enquanto aguarda! 🚀

---

**Criado em:** 04/12/2025  
**Conta:** LudoConto (acct_1RqI6J0Tz9khDe1D)

