-- Enable Row Level Security
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_usage ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Users can update their own subscription metadata" ON subscriptions;
DROP POLICY IF EXISTS "Service role has full access to subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Users can view their own usage" ON subscription_usage;
DROP POLICY IF EXISTS "Service role has full access to usage" ON subscription_usage;

-- Subscriptions policies

-- Policy: Users can view their own subscriptions
CREATE POLICY "Users can view their own subscriptions"
ON subscriptions
FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can update only the metadata of their own subscriptions
CREATE POLICY "Users can update their own subscription metadata"
ON subscriptions
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id
  AND plan = OLD.plan  -- Cannot change plan directly
  AND status = OLD.status  -- Cannot change status directly
  AND stripe_customer_id = OLD.stripe_customer_id  -- Cannot change Stripe IDs
  AND stripe_subscription_id = OLD.stripe_subscription_id
);

-- Policy: Service role can do anything (for webhooks and server actions)
CREATE POLICY "Service role has full access to subscriptions"
ON subscriptions
FOR ALL
USING (auth.jwt()->>'role' = 'service_role')
WITH CHECK (auth.jwt()->>'role' = 'service_role');

-- Usage policies

-- Policy: Users can view their own usage
CREATE POLICY "Users can view their own usage"
ON subscription_usage
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM subscriptions
    WHERE subscriptions.id = subscription_usage.subscription_id
      AND subscriptions.user_id = auth.uid()
  )
);

-- Policy: Service role has full access
CREATE POLICY "Service role has full access to usage"
ON subscription_usage
FOR ALL
USING (auth.jwt()->>'role' = 'service_role')
WITH CHECK (auth.jwt()->>'role' = 'service_role');

-- Grant access to authenticated users
GRANT SELECT ON subscriptions TO authenticated;
GRANT UPDATE ON subscriptions TO authenticated;
GRANT SELECT ON subscription_usage TO authenticated;

-- Grant full access to service role
GRANT ALL ON subscriptions TO service_role;
GRANT ALL ON subscription_usage TO service_role;

-- Grant usage on sequences
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO service_role;

