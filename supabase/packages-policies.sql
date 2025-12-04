-- Enable Row Level Security
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view packages from their condo" ON packages;
DROP POLICY IF EXISTS "Users can insert packages to their condo" ON packages;
DROP POLICY IF EXISTS "Users can update packages from their condo" ON packages;
DROP POLICY IF EXISTS "Users can delete packages from their condo" ON packages;
DROP POLICY IF EXISTS "Service role has full access to packages" ON packages;

-- Policy: Users can view packages from their condo
CREATE POLICY "Users can view packages from their condo"
ON packages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM subscriptions
    WHERE subscriptions.user_id = auth.uid()
      AND subscriptions.condo_id = packages.condo_id
  )
);

-- Policy: Users can insert packages to their condo
CREATE POLICY "Users can insert packages to their condo"
ON packages
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM subscriptions
    WHERE subscriptions.user_id = auth.uid()
      AND subscriptions.condo_id = packages.condo_id
  )
);

-- Policy: Users can update packages from their condo
CREATE POLICY "Users can update packages from their condo"
ON packages
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM subscriptions
    WHERE subscriptions.user_id = auth.uid()
      AND subscriptions.condo_id = packages.condo_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM subscriptions
    WHERE subscriptions.user_id = auth.uid()
      AND subscriptions.condo_id = packages.condo_id
  )
);

-- Policy: Users can delete packages from their condo
CREATE POLICY "Users can delete packages from their condo"
ON packages
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM subscriptions
    WHERE subscriptions.user_id = auth.uid()
      AND subscriptions.condo_id = packages.condo_id
  )
);

-- Policy: Service role has full access
CREATE POLICY "Service role has full access to packages"
ON packages
FOR ALL
USING (auth.jwt()->>'role' = 'service_role')
WITH CHECK (auth.jwt()->>'role' = 'service_role');

-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON packages TO authenticated;
GRANT ALL ON packages TO service_role;

