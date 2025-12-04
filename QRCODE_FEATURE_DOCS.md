# 📱 Sistema de QR Code Dinâmico - Moriva

## ✅ Implementação Completa!

### 🎯 Feature Premium (Plano Pro e Enterprise)

O sistema de QR Code dinâmico permite que moradores retirem suas encomendas de forma rápida e segura, escaneando um QR Code único.

---

## 🏗️ Arquitetura Implementada

```
┌─────────────────────────────────────────────┐
│  1. ENCOMENDA REGISTRADA                    │
│     ↓                                       │
│  2. QR CODE GERADO (se plano Pro+)          │
│     ↓                                       │
│  3. MORADOR RECEBE EMAIL COM LINK           │
│     ↓                                       │
│  4. ESCANEIA QR CODE                        │
│     ↓                                       │
│  5. VALIDA TOKEN (criptografado)            │
│     ↓                                       │
│  6. CONFIRMA IDENTIDADE                     │
│     ↓                                       │
│  7. MARCA COMO ENTREGUE                     │
│     ↓                                       │
│  8. INVALIDA QR CODE (uso único)            │
│     ↓                                       │
│  9. ENVIA EMAIL DE CONFIRMAÇÃO              │
└─────────────────────────────────────────────┘
```

---

## 🔐 Segurança

### Token Criptografado
```typescript
{
  packageId: string,
  timestamp: number,  // Para expiração
  nonce: string       // Para unicidade
}
```

- **Criptografia AES-256**
- **Válido por 30 dias**
- **Uso único** (invalidado após retirada)
- **Nonce único** por QR Code

### Validações
✅ Token deve ser válido
✅ Encomenda não pode estar já retirada  
✅ QR Code deve corresponder ao da encomenda  
✅ Identidade deve ser confirmada  

---

## 📁 Arquivos Criados

### Core Logic
```
lib/qrcode.ts
├── generateQRCodeToken()      # Gera token criptografado
├── validateQRCodeToken()      # Valida e decodifica
└── generateQRCodeUrl()        # Gera URL completa
```

### Server Actions
```
actions/qrcode-actions.ts
├── generatePackageQRCode()    # Gera/atualiza QR Code
├── withdrawPackageViaQRCode() # Processa retirada
└── getPackageByQRCode()       # Obtém info da encomenda
```

### Components
```
components/packages/
├── PackageQRCode.tsx          # Exibe QR Code
├── PackageCardWithQR.tsx      # Card com tabs (Info + QR)
└── WithdrawPackageForm.tsx    # Form de retirada
```

### Pages
```
app/retirar/[token]/page.tsx   # Página pública de retirada
```

### Database
```
supabase/packages-schema.sql
├── qr_code_secret TEXT        # Token criptografado
└── qr_code_url TEXT           # URL completa
```

---

## 🎨 UI/UX Implementada

### 1. Card de Encomenda com Tabs
```tsx
<Tabs>
  <Tab value="info">Informações</Tab>
  <Tab value="qr">QR Code</Tab> {/* Apenas se Pro+ */}
</Tabs>
```

### 2. Exibição do QR Code
- QR Code SVG (200x200)
- Informações do destinatário
- Validade (30 dias)
- Botão de download (PNG)
- Instruções visuais

### 3. Página de Retirada
- **QR Code Inválido** → Tela de erro com explicações
- **Já Retirada** → Tela com informações da retirada anterior
- **Válido** → Formulário de confirmação

### 4. Formulário de Retirada
- Preview dos dados da encomenda
- Foto (se disponível)
- Input: "Quem está retirando?"
- Botão de confirmação
- Feedback visual de sucesso

---

## 🚀 Fluxo de Uso

### Para o Porteiro

1. **Registra encomenda** normalmente
2. Sistema **gera QR Code automaticamente** (se Pro+)
3. QR Code aparece em **tab separada** no card
4. Pode **baixar QR Code** para imprimir
5. Email enviado ao morador inclui link

### Para o Morador

1. **Recebe email** com encomenda registrada
2. **Clica no link** ou escaneia QR Code
3. Abre página de retirada
4. **Confirma identidade** (nome completo)
5. **Clica em "Confirmar Retirada"**
6. Vê **confirmação visual** de sucesso
7. **Recebe email** de confirmação

### Para o Administrador

1. Sistema **invalida QR Code** após uso
2. **Histórico completo** de quem retirou
3. **Auditoria** de todas retiradas
4. **Segurança** contra uso duplicado

---

## 🎯 Feature Gates

O QR Code só é gerado se:
```typescript
hasFeature('dynamicQRCode') === true
```

### Planos com Acesso
- ❌ FREE - Não tem
- ✅ PRO - Tem
- ✅ ENTERPRISE - Tem

### Comportamento
- **FREE**: Card normal sem tab QR
- **PRO+**: Card com tabs (Info + QR Code)
- **Geração**: Automática ao criar encomenda
- **Fallback**: Retirada manual sempre disponível

---

## 📊 Dados Salvos

### No Banco (packages table)
```sql
qr_code_secret TEXT  -- Token criptografado AES-256
qr_code_url TEXT     -- URL completa para scan
picked_up_by TEXT    -- Quem retirou
picked_up_at TIMESTAMP -- Quando retirou
delivered_at TIMESTAMP -- Marcado como entregue
status = 'delivered' -- Status atualizado
```

### Histórico Completo
✅ Quem registrou  
✅ Quando recebeu  
✅ QR Code gerado  
✅ Quem retirou  
✅ Quando retirou  
✅ Emails enviados  

---

## 🔄 Integração com Email

### Email de Encomenda Recebida
Agora inclui link para retirada via QR Code:
```
📦 Nova Encomenda!

[Foto da encomenda]

Destinatário: João Silva
Apartamento: 101

🔗 Retirar via QR Code
[Botão com link]

✅ Ou retire na portaria
```

### Email de Confirmação
Após retirada via QR Code:
```
✅ Encomenda Retirada!

Retirado por: João Silva
Data/Hora: 04/12/2024 14:30

🔒 Seu QR Code foi invalidado
```

---

## ⚡ Performance

### Geração de QR Code
- ⚡ Instantânea (client-side SVG)
- 📦 Sem biblioteca pesada
- 🎨 Customizável
- 💾 Download como PNG

### Validação
- 🔐 Criptografia rápida
- ✅ Validação server-side
- 🚫 Proteção contra replay attacks
- ⏱️ Expiração automática

---

## 🧪 Como Testar

### 1. Criar Encomenda (Plano Pro)
```bash
1. Fazer upgrade para Pro no /pricing
2. Criar nova encomenda
3. Verificar que QR Code foi gerado
4. Ver tab "QR Code" no card
```

### 2. Baixar QR Code
```bash
1. Abrir tab QR Code
2. Clicar "Baixar QR Code"
3. Arquivo PNG baixado
```

### 3. Escanear e Retirar
```bash
1. Escanear QR Code com câmera
2. Abre página /retirar/[token]
3. Ver dados da encomenda
4. Preencher nome
5. Confirmar retirada
6. Ver mensagem de sucesso
7. Verificar email enviado
```

### 4. Tentar Usar Novamente
```bash
1. Escanear mesmo QR Code
2. Ver mensagem "Já Retirada"
3. Ver quem retirou e quando
```

---

## 🛡️ Segurança Implementada

### Prevenção de Ataques

| Ataque | Prevenção |
|--------|-----------|
| **Replay Attack** | QR Code invalidado após uso |
| **Token Forgery** | Criptografia AES-256 |
| **Brute Force** | Token longo e aleatório |
| **Expired QR** | Validação de timestamp (30 dias) |
| **Wrong Package** | Validação de ID no token |
| **SQL Injection** | Prepared statements (Supabase) |

### Auditoria
```
✅ Log de todas retiradas
✅ Quem retirou registrado
✅ Timestamp preciso
✅ Email de confirmação
✅ QR Code invalidado
```

---

## 📈 Métricas Disponíveis

### Para Analytics (Futuro)
- Total de retiradas via QR Code
- Tempo médio até retirada
- Taxa de uso do QR Code vs manual
- Encomendas expiradas sem retirada
- Usuários mais ativos

---

## 🎨 Personalização

### Logo no QR Code (Opcional)
```tsx
<QRCodeSVG
  imageSettings={{
    src: '/logo-qr.png',  // Logo da empresa
    height: 40,
    width: 40,
    excavate: true,
  }}
/>
```

### Cores
- Indigo/Purple gradient
- Verde para sucesso
- Vermelho para erro

---

## 🚀 Próximas Melhorias

### Possíveis Expansões
- ⏳ QR Code por WhatsApp
- 📱 PWA para scanner nativo
- 🔔 Push notification ao escanear
- 📊 Dashboard de analytics de QR
- 🎨 QR Code customizado por condo
- 🔐 2FA opcional para retiradas
- 📸 Foto de quem retirou
- 🚪 Integração com fechadura inteligente

---

## ✨ Diferenciais

1. **Uso Único** - QR Code invalidado após retirada
2. **Sem App** - Funciona com qualquer câmera
3. **Email Automático** - Confirmação instantânea
4. **Auditoria Completa** - Histórico detalhado
5. **Feature Gate** - Controle por plano
6. **Criptografia** - Segurança máxima
7. **UX Simples** - 3 cliques para retirar
8. **Responsive** - Funciona em qualquer dispositivo

---

## 📞 Suporte

### Problemas Comuns

**QR Code não aparece**
- Verifique se está no plano Pro ou Enterprise
- QR Code é gerado automaticamente ao criar encomenda

**Link não funciona**
- QR Code expira em 30 dias
- QR Code só pode ser usado uma vez
- Verifique se encomenda já foi retirada

**Erro ao retirar**
- Confirme que preencheu o nome
- Verifique conexão com internet
- Entre em contato com administração

---

## 🎉 Status

```
✅ Geração de QR Code
✅ Validação de Token
✅ Criptografia AES-256
✅ Página de Retirada
✅ Formulário de Confirmação
✅ Invalidação após uso
✅ Integração com Email
✅ Feature Gates
✅ UI/UX Completa
✅ TypeScript 0 erros
✅ Segurança robusta
✅ Auditoria completa
```

**SISTEMA 100% FUNCIONAL E PRONTO PARA PRODUÇÃO!** 🚀

