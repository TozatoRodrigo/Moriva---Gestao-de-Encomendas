-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  condo_id UUID NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('free', 'pro', 'enterprise')) DEFAULT 'free',
  status TEXT NOT NULL CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'unpaid')) DEFAULT 'trialing',
  
  -- Stripe fields
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,
  
  -- Billing cycle
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  trial_end TIMESTAMPTZ,
  
  -- Features and limits (JSONB for flexibility)
  limits JSONB NOT NULL DEFAULT '{
    "maxUnits": 50,
    "maxPackagesPerMonth": 100,
    "maxStorageGB": 1,
    "maxUsers": 2,
    "maxApiCalls": 0,
    "historyDays": 30
  }'::jsonb,
  
  features JSONB NOT NULL DEFAULT '{
    "manualEntry": true,
    "photoUpload": true,
    "emailNotifications": true,
    "ocrAutoFill": false,
    "dynamicQRCode": false,
    "pushNotifications": false,
    "smsNotifications": false,
    "whatsappNotifications": false,
    "advancedAnalytics": false,
    "apiAccess": false,
    "bulkImport": false,
    "customBranding": false,
    "multiCondo": false,
    "whiteLabel": false,
    "erpIntegration": false,
    "iotLockers": false,
    "blockchainAudit": false,
    "dedicatedSupport": false,
    "slaGuarantee": false,
    "customIntegrations": false
  }'::jsonb,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usage tracking table
CREATE TABLE IF NOT EXISTS subscription_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  
  -- Usage period
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  
  -- Usage metrics
  packages_count INTEGER DEFAULT 0,
  storage_used_gb DECIMAL(10, 2) DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  api_calls INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(subscription_id, period_start)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_condo_id ON subscriptions(condo_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscription_usage_subscription_id ON subscription_usage(subscription_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON subscriptions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_subscription_usage_updated_at ON subscription_usage;
CREATE TRIGGER update_subscription_usage_updated_at
BEFORE UPDATE ON subscription_usage
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Function to check if user has a feature
CREATE OR REPLACE FUNCTION has_feature(
  p_user_id UUID,
  p_feature TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_has_feature BOOLEAN;
BEGIN
  SELECT (features->>p_feature)::BOOLEAN INTO v_has_feature
  FROM subscriptions
  WHERE user_id = p_user_id
    AND status IN ('active', 'trialing')
  ORDER BY created_at DESC
  LIMIT 1;
  
  RETURN COALESCE(v_has_feature, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active subscription
CREATE OR REPLACE FUNCTION get_active_subscription(p_user_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  condo_id UUID,
  plan TEXT,
  status TEXT,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  stripe_price_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN,
  trial_end TIMESTAMPTZ,
  limits JSONB,
  features JSONB,
  metadata JSONB,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM subscriptions
  WHERE subscriptions.user_id = p_user_id
    AND subscriptions.status IN ('active', 'trialing')
  ORDER BY subscriptions.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check usage limit
CREATE OR REPLACE FUNCTION check_usage_limit(
  p_subscription_id UUID,
  p_limit_key TEXT,
  p_current_value INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
  v_limit_value INTEGER;
BEGIN
  SELECT (limits->>p_limit_key)::INTEGER INTO v_limit_value
  FROM subscriptions
  WHERE id = p_subscription_id;
  
  -- If limit is -1 (unlimited), always return TRUE
  IF v_limit_value = -1 THEN
    RETURN TRUE;
  END IF;
  
  -- Check if current value is below limit
  RETURN p_current_value < v_limit_value;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- View: subscription with current usage
CREATE OR REPLACE VIEW subscription_with_usage AS
SELECT 
  s.*,
  su.packages_count,
  su.storage_used_gb,
  su.active_users,
  su.api_calls
FROM subscriptions s
LEFT JOIN LATERAL (
  SELECT *
  FROM subscription_usage
  WHERE subscription_id = s.id
    AND period_start <= NOW()
    AND period_end >= NOW()
  ORDER BY period_start DESC
  LIMIT 1
) su ON TRUE;

-- Initial setup: Create default free subscription for existing users (if any)
-- This would run when setting up a new project
-- You can comment it out after initial setup
```

INSERT INTO subscriptions (user_id, condo_id, plan, status, current_period_start, current_period_end)
SELECT 
  id as user_id,
  uuid_generate_v4() as condo_id,
  'free' as plan,
  'trialing' as status,
  NOW() as current_period_start,
  NOW() + INTERVAL '14 days' as current_period_end
FROM auth.users
WHERE id NOT IN (SELECT user_id FROM subscriptions);
```

