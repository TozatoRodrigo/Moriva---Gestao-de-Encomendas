# 🎯 Guia de Setup Supabase - Moriva

## ✅ PASSO 1: Credenciais (COMPLETO!)

Arquivo `.env.local` criado com suas credenciais! ✅

---

## 📝 PASSO 2: Executar SQLs no Supabase

### **Como executar:**

1. Acesse seu projeto Supabase: https://gjoyttnnciwkbgpabxwo.supabase.co
2. Vá em **SQL Editor** (ícone de banco de dados no menu lateral)
3. Clique em **+ New query**
4. Copie e cole cada script abaixo
5. Clique em **RUN** (ou pressione Ctrl+Enter)
6. Aguarde a confirmação "Success"
7. Repita para os 4 scripts na ordem

---

## 🗄️ SCRIPT 1: Subscriptions Schema

**O que faz:** Cria tabelas de assinaturas e planos

**Copie e execute este SQL:**

```sql
-- Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Tabela de Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  condo_id UUID NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('free', 'pro', 'enterprise')),
  status TEXT NOT NULL CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'unpaid')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  limits JSONB DEFAULT '{}'::jsonb,
  features JSONB DEFAULT '{}'::jsonb,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  stripe_price_id TEXT,
  stripe_product_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Uso da Subscription
CREATE TABLE IF NOT EXISTS subscription_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  packages_count INTEGER DEFAULT 0,
  storage_used_gb DECIMAL(10, 2) DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  api_calls INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para subscriptions
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON subscriptions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger para subscription_usage
DROP TRIGGER IF EXISTS update_subscription_usage_updated_at ON subscription_usage;
CREATE TRIGGER update_subscription_usage_updated_at
BEFORE UPDATE ON subscription_usage
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Função para criar subscription FREE para novos usuários
CREATE OR REPLACE FUNCTION create_free_subscription_for_new_user()
RETURNS TRIGGER AS $$
DECLARE
    default_limits JSONB := '{
        "maxUnits": 50,
        "maxPackagesPerMonth": 100,
        "maxStorageGb": 1,
        "maxUsers": 2,
        "maxApiCallsPerMonth": 0,
        "historyDays": 30
    }';
    default_features JSONB := '{
        "manualPackageEntry": true,
        "photoUpload": true,
        "emailNotifications": true,
        "ocrAutoFill": false,
        "dynamicQRCode": false,
        "pushNotifications": false,
        "smsNotifications": false,
        "whatsappNotifications": false,
        "advancedAnalytics": false,
        "apiAccess": false,
        "batchImport": false,
        "customBranding": false,
        "multiCondo": false,
        "whiteLabel": false,
        "erpIntegration": false,
        "iotSmartLockers": false,
        "blockchainAudit": false,
        "dedicatedSupport": false,
        "slaGuaranteed": false,
        "customIntegrations": false
    }';
    v_condo_id UUID;
BEGIN
    v_condo_id := uuid_generate_v4();

    INSERT INTO public.subscriptions (user_id, condo_id, plan, status, current_period_start, current_period_end, limits, features)
    VALUES (
        NEW.id,
        v_condo_id,
        'free',
        'trialing',
        NOW(),
        NOW() + INTERVAL '14 days',
        default_limits,
        default_features
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar subscription ao criar usuário
DROP TRIGGER IF EXISTS create_user_subscription_trigger ON auth.users;
CREATE TRIGGER create_user_subscription_trigger
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION create_free_subscription_for_new_user();

-- Função para verificar se usuário tem uma feature
CREATE OR REPLACE FUNCTION has_feature(p_user_id UUID, p_feature_name TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_subscription subscriptions;
BEGIN
    SELECT * INTO user_subscription
    FROM subscriptions
    WHERE user_id = p_user_id AND status IN ('active', 'trialing')
    LIMIT 1;

    IF user_subscription IS NULL THEN
        RETURN FALSE;
    END IF;

    RETURN (user_subscription.features ->> p_feature_name)::BOOLEAN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para obter subscription ativa
CREATE OR REPLACE FUNCTION get_active_subscription(p_user_id UUID)
RETURNS SETOF subscriptions AS $$
BEGIN
    RETURN QUERY
    SELECT *
    FROM subscriptions
    WHERE user_id = p_user_id AND status IN ('active', 'trialing')
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Aguarde "Success" e continue para o próximo!** ✅

---

## 🔐 SCRIPT 2: Subscriptions Policies (RLS)

**O que faz:** Configura segurança e permissões

**Copie e execute este SQL:**

```sql
-- RLS para subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Policy SELECT: Usuários veem suas próprias subscriptions
DROP POLICY IF EXISTS "Usuários podem ver suas próprias subscriptions" ON subscriptions;
CREATE POLICY "Usuários podem ver suas próprias subscriptions" ON subscriptions
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- Policy INSERT: Apenas service_role pode criar
DROP POLICY IF EXISTS "Serviço pode criar subscriptions" ON subscriptions;
CREATE POLICY "Serviço pode criar subscriptions" ON subscriptions
FOR INSERT TO service_role
WITH CHECK (TRUE);

-- Policy UPDATE: Usuários podem atualizar cancel_at_period_end
DROP POLICY IF EXISTS "Usuários podem atualizar suas próprias subscriptions" ON subscriptions;
CREATE POLICY "Usuários podem atualizar suas próprias subscriptions" ON subscriptions
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy DELETE: Apenas service_role
DROP POLICY IF EXISTS "Serviço pode deletar subscriptions" ON subscriptions;
CREATE POLICY "Serviço pode deletar subscriptions" ON subscriptions
FOR DELETE TO service_role
USING (TRUE);

-- RLS para subscription_usage
ALTER TABLE subscription_usage ENABLE ROW LEVEL SECURITY;

-- Policy SELECT: Usuários veem seu próprio uso
DROP POLICY IF EXISTS "Usuários podem ver seu próprio uso" ON subscription_usage;
CREATE POLICY "Usuários podem ver seu próprio uso" ON subscription_usage
FOR SELECT TO authenticated
USING (subscription_id IN (SELECT id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy INSERT/UPDATE/DELETE: Apenas service_role
DROP POLICY IF EXISTS "Serviço pode inserir dados de uso" ON subscription_usage;
CREATE POLICY "Serviço pode inserir dados de uso" ON subscription_usage
FOR INSERT TO service_role
WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Serviço pode atualizar dados de uso" ON subscription_usage;
CREATE POLICY "Serviço pode atualizar dados de uso" ON subscription_usage
FOR UPDATE TO service_role
USING (TRUE);

DROP POLICY IF EXISTS "Serviço pode deletar dados de uso" ON subscription_usage;
CREATE POLICY "Serviço pode deletar dados de uso" ON subscription_usage
FOR DELETE TO service_role
USING (TRUE);
```

**Aguarde "Success" e continue!** ✅

---

## 📦 SCRIPT 3: Packages Schema

**O que faz:** Cria tabelas de encomendas e storage

**Copie e execute este SQL:**

```sql
-- Tabela de Encomendas
CREATE TABLE IF NOT EXISTS packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  condo_id UUID NOT NULL,
  
  -- Recipient info
  recipient_name TEXT NOT NULL,
  recipient_unit TEXT NOT NULL,
  recipient_phone TEXT,
  
  -- Package info
  tracking_code TEXT,
  carrier TEXT,
  description TEXT,
  
  -- Photos
  photo_url TEXT,
  
  -- QR Code (Feature Pro)
  qr_code_secret TEXT,
  qr_code_url TEXT,
  
  -- Status
  status TEXT NOT NULL CHECK (status IN ('pending', 'delivered', 'returned')) DEFAULT 'pending',
  
  -- Timestamps
  received_at TIMESTAMPTZ DEFAULT NOW(),
  delivered_at TIMESTAMPTZ,
  
  -- Who registered
  registered_by UUID REFERENCES auth.users(id),
  
  -- Who picked up
  picked_up_by TEXT,
  picked_up_at TIMESTAMPTZ,
  
  -- Metadata
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes para performance
CREATE INDEX IF NOT EXISTS idx_packages_condo_id ON packages(condo_id);
CREATE INDEX IF NOT EXISTS idx_packages_status ON packages(status);
CREATE INDEX IF NOT EXISTS idx_packages_recipient_unit ON packages(recipient_unit);
CREATE INDEX IF NOT EXISTS idx_packages_received_at ON packages(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_packages_tracking_code ON packages(tracking_code);

-- Trigger para updated_at
DROP TRIGGER IF EXISTS update_packages_updated_at ON packages;
CREATE TRIGGER update_packages_updated_at
BEFORE UPDATE ON packages
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Função para marcar como entregue
CREATE OR REPLACE FUNCTION deliver_package(
  p_package_id UUID,
  p_picked_up_by TEXT
)
RETURNS packages AS $$
DECLARE
  v_package packages;
BEGIN
  UPDATE packages
  SET 
    status = 'delivered',
    picked_up_by = p_picked_up_by,
    picked_up_at = NOW(),
    delivered_at = NOW()
  WHERE id = p_package_id
  RETURNING * INTO v_package;
  
  RETURN v_package;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Storage bucket para fotos
INSERT INTO storage.buckets (id, name, public)
VALUES ('package-photos', 'package-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Anyone can view package photos" ON storage.objects;
CREATE POLICY "Anyone can view package photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'package-photos');

DROP POLICY IF EXISTS "Authenticated users can upload package photos" ON storage.objects;
CREATE POLICY "Authenticated users can upload package photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'package-photos');

DROP POLICY IF EXISTS "Users can update their own uploads" ON storage.objects;
CREATE POLICY "Users can update their own uploads"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'package-photos' AND auth.uid()::text = owner);

DROP POLICY IF EXISTS "Users can delete their own uploads" ON storage.objects;
CREATE POLICY "Users can delete their own uploads"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'package-photos' AND auth.uid()::text = owner);
```

**Aguarde "Success" e continue!** ✅

---

## 🔐 SCRIPT 4: Packages Policies (RLS)

**O que faz:** Configura segurança das encomendas

**Copie e execute este SQL:**

```sql
-- RLS para packages
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

-- Policy SELECT: Usuários veem encomendas do seu condomínio
DROP POLICY IF EXISTS "Usuários podem ver encomendas do seu condomínio" ON packages;
CREATE POLICY "Usuários podem ver encomendas do seu condomínio" ON packages
FOR SELECT TO authenticated
USING (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy INSERT: Usuários podem registrar encomendas
DROP POLICY IF EXISTS "Usuários podem registrar encomendas" ON packages;
CREATE POLICY "Usuários podem registrar encomendas" ON packages
FOR INSERT TO authenticated
WITH CHECK (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy UPDATE: Usuários podem atualizar encomendas do seu condomínio
DROP POLICY IF EXISTS "Usuários podem atualizar encomendas" ON packages;
CREATE POLICY "Usuários podem atualizar encomendas" ON packages
FOR UPDATE TO authenticated
USING (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()))
WITH CHECK (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy DELETE: Apenas service_role
DROP POLICY IF EXISTS "Admins podem deletar encomendas" ON packages;
CREATE POLICY "Admins podem deletar encomendas" ON packages
FOR DELETE TO service_role
USING (TRUE);
```

**Aguarde "Success"!** ✅

---

## ✅ PASSO 3: Verificar Storage

1. Vá em **Storage** no menu lateral
2. Verifique se existe o bucket `package-photos`
3. Se não existir, clique em **New bucket**:
   - Nome: `package-photos`
   - ✅ Marcar como **Public bucket**
   - Clique em **Create bucket**

---

## 🎉 PRONTO! SUPABASE CONFIGURADO!

### **Agora você pode:**

1. ✅ Testar a aplicação localmente
2. ✅ Criar usuários
3. ✅ Registrar encomendas
4. ✅ Upload de fotos

### **Próximo passo: Stripe!**

Quando estiver pronto, me avise que configuramos o Stripe! 🚀

---

## 🧪 Teste Rápido

Execute no terminal:

```bash
cd /Volumes/Projetos/Moriva
npm run dev
```

Acesse: http://localhost:3000

1. Clique em "Começar Agora"
2. Registre um usuário
3. Faça login
4. Veja o dashboard

Se funcionar, Supabase está OK! ✅

