# 🚀 Moriva - Guia de Início Rápido

## ✅ Status da Integração

**Data:** 04/12/2025  
**Conta Stripe:** LudoConto (acct_1RqI6J0Tz9khDe1D)  
**Status:** ✅ Supabase e Stripe configurados e prontos para uso!

---

## 🎯 Como Iniciar o Projeto

### Opção 1: Script Automático (Recomendado)

**Terminal 1 - Servidor Next.js:**
```bash
./start-dev.sh
```

**Terminal 2 - Webhook Stripe:**
```bash
./stripe-webhook-local.sh
```

### Opção 2: Manual

**Terminal 1:**
```bash
npm run dev
```

**Terminal 2:**
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

---

## 🔧 Configuração Inicial (Apenas 1x)

### 1. Webhook Secret

Após executar `./stripe-webhook-local.sh`, você verá algo como:

```
> Ready! You are using Stripe API Version [2024-11-20.acacia]. Your webhook signing secret is whsec_abc123...
```

**Copie o `whsec_...` e atualize no `.env.local`:**

```bash
STRIPE_WEBHOOK_SECRET=whsec_SEU_SECRET_AQUI
```

Depois, **reinicie o servidor** (Ctrl+C e execute `./start-dev.sh` novamente).

---

## 🧪 Testando a Aplicação

### 1. Criar uma Conta
1. Acesse: http://localhost:3000/auth/register
2. Crie uma conta com e-mail e senha
3. Você será redirecionado para o dashboard
4. **Plano inicial:** FREE (50 encomendas/mês)

### 2. Testar Upgrade de Plano
1. Acesse: http://localhost:3000/pricing
2. Escolha um plano (Pro ou Enterprise)
3. Clique em "Assinar"
4. Use o cartão de teste: **4242 4242 4242 4242**
   - Validade: 12/25
   - CVC: 123
   - CEP: 01310-100
5. Complete o checkout
6. Você será redirecionado de volta ao dashboard
7. Seu plano agora é **Pro** ou **Enterprise**! 🎉

### 3. Testar Funcionalidades

#### Criar Encomenda
1. Acesse: http://localhost:3000/encomendas/nova
2. Preencha os dados da encomenda
3. **Opcional:** Faça upload de uma foto
4. Clique em "Registrar Encomenda"
5. Um QR Code será gerado automaticamente

#### Ver Analytics (Apenas Pro/Enterprise)
1. Acesse: http://localhost:3000/analytics
2. Veja gráficos de:
   - Tendência de encomendas
   - Distribuição por transportadora
   - Unidades com mais encomendas

#### Testar QR Code
1. Vá em http://localhost:3000/encomendas
2. Clique em uma encomenda
3. Vá na aba "QR Code"
4. Escaneie o QR Code ou clique no link
5. Confirme a retirada da encomenda

---

## 📊 Recursos por Plano

### Free
- ✅ Até 50 encomendas/mês
- ✅ CRUD de encomendas
- ✅ Upload de fotos
- ✅ Notificações por email
- ❌ QR Code dinâmico
- ❌ Analytics
- ❌ WhatsApp/SMS
- ❌ OCR auto-preenchimento

### Pro (R$ 97/mês ou R$ 970/ano)
- ✅ Até 500 encomendas/mês
- ✅ CRUD de encomendas
- ✅ Upload de fotos
- ✅ Notificações por email
- ✅ **QR Code dinâmico**
- ✅ **Analytics básico**
- ❌ WhatsApp/SMS
- ❌ OCR auto-preenchimento

### Enterprise (R$ 297/mês ou R$ 2.970/ano)
- ✅ **Encomendas ilimitadas**
- ✅ CRUD de encomendas
- ✅ Upload de fotos
- ✅ Notificações por email
- ✅ QR Code dinâmico
- ✅ **Analytics avançado**
- ✅ **WhatsApp e SMS**
- ✅ **OCR auto-preenchimento**

---

## 🔍 URLs Importantes

| Página | URL | Descrição |
|--------|-----|-----------|
| Home | http://localhost:3000 | Página inicial |
| Login | http://localhost:3000/auth/login | Login de usuários |
| Registro | http://localhost:3000/auth/register | Criar conta |
| Dashboard | http://localhost:3000/dashboard | Painel principal |
| Encomendas | http://localhost:3000/encomendas | Lista de encomendas |
| Nova Encomenda | http://localhost:3000/encomendas/nova | Registrar encomenda |
| Analytics | http://localhost:3000/analytics | Relatórios (Pro/Enterprise) |
| Pricing | http://localhost:3000/pricing | Planos e preços |

---

## 🧪 Cartões de Teste Stripe

| Cenário | Número do Cartão | Resultado |
|---------|------------------|-----------|
| Sucesso | 4242 4242 4242 4242 | ✅ Pagamento aprovado |
| 3D Secure | 4000 0027 6000 3184 | 🔒 Requer autenticação |
| Falha | 4000 0000 0000 0002 | ❌ Pagamento recusado |

**Dados adicionais:**
- Validade: Qualquer data futura (ex: 12/25)
- CVC: Qualquer 3 dígitos (ex: 123)
- CEP: Qualquer CEP válido (ex: 01310-100)

---

## 🐛 Troubleshooting

### Erro: "Failed to fetch subscription"
- **Solução:** Verifique se o Supabase está configurado corretamente no `.env.local`
- Teste a conexão no Supabase Dashboard

### Erro: "Stripe webhook failed"
- **Solução:** Execute o `./stripe-webhook-local.sh` em outro terminal
- Copie o webhook secret e atualize no `.env.local`
- Reinicie o servidor

### Erro: "Feature not available"
- **Solução:** Certifique-se de que seu plano tem acesso ao recurso
- Faça upgrade do plano em http://localhost:3000/pricing

### Erro ao criar encomenda
- **Solução:** Verifique se você não atingiu o limite do seu plano
- Veja seu uso em http://localhost:3000/dashboard

### Conta Stripe Incorreta
- **Solução:** Faça logout e login novamente:
  ```bash
  stripe logout
  stripe login
  ```

---

## 📁 Arquivos Importantes

| Arquivo | Descrição |
|---------|-----------|
| `.env.local` | Variáveis de ambiente (chaves da API) |
| `STRIPE_CONFIGURACAO.md` | Detalhes da configuração do Stripe |
| `SUPABASE_SETUP_GUIDE.md` | Scripts SQL do Supabase |
| `start-dev.sh` | Script para iniciar o servidor |
| `stripe-webhook-local.sh` | Script para webhook local |

---

## 📚 Próximos Passos

### Para Desenvolvimento
1. ✅ Testar todas as funcionalidades localmente
2. ✅ Verificar feature gates (limites por plano)
3. ✅ Testar fluxo de checkout completo
4. ✅ Testar cancelamento de assinatura

### Para Produção
1. ⏳ Configurar domínio (ex: moriva.com.br)
2. ⏳ Deploy na Vercel
3. ⏳ Ativar modo Live no Stripe
4. ⏳ Configurar webhook de produção
5. ⏳ Atualizar variáveis de ambiente na Vercel
6. ⏳ Testar em produção com pilotos

---

## 🆘 Precisa de Ajuda?

### Documentação
- **Stripe:** https://stripe.com/docs
- **Supabase:** https://supabase.com/docs
- **Next.js:** https://nextjs.org/docs

### Dashboards
- **Stripe (Test):** https://dashboard.stripe.com/test/dashboard
- **Supabase:** https://gjoyttnnciwkbgpabxwo.supabase.co

---

## ✅ Checklist de Testes

Antes de fazer o deploy, teste todos os cenários:

- [ ] Criar conta de usuário
- [ ] Fazer login/logout
- [ ] Visualizar plano atual no dashboard
- [ ] Criar uma encomenda (plano Free)
- [ ] Fazer upgrade para Pro
- [ ] Criar encomenda com QR Code (Pro)
- [ ] Visualizar analytics (Pro)
- [ ] Fazer upgrade para Enterprise
- [ ] Testar limite ilimitado de encomendas
- [ ] Cancelar assinatura no portal do Stripe
- [ ] Verificar que os recursos premium foram removidos
- [ ] Testar retirada de encomenda via QR Code
- [ ] Verificar notificações por email

---

## 🔄 Histórico

### 04/12/2025 - Reconfiguração
- ✅ Migrado para conta correta (LudoConto)
- ✅ Novos produtos e preços criados
- ✅ Documentação atualizada

---

**🎉 Tudo pronto! Bons testes!**

Execute `./start-dev.sh` para começar! 🚀

**Conta Stripe:** LudoConto (acct_1RqI6J0Tz9khDe1D)

