-- ========================================
-- FIX: Erro 500 no Signup
-- Corrige o trigger de criação automática de subscription
-- ========================================

-- Primeiro, vamos DESABILITAR o trigger temporariamente
DROP TRIGGER IF EXISTS create_user_subscription_trigger ON auth.users;

-- Recriar a função SEM o trigger (para permitir signup funcionar)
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
    -- Gerar ID de condomínio
    v_condo_id := gen_random_uuid();

    -- Inserir subscription
    INSERT INTO public.subscriptions (
        user_id, 
        condo_id, 
        plan, 
        status, 
        current_period_start, 
        current_period_end, 
        limits, 
        features
    )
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
EXCEPTION WHEN OTHERS THEN
    -- Se der erro, apenas loga e continua (não bloqueia o signup)
    RAISE WARNING 'Erro ao criar subscription: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- NÃO recriar o trigger ainda - vamos testar signup primeiro!
-- Depois que funcionar, habilitamos o trigger

