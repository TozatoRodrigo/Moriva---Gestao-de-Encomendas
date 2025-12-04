-- ========================================
-- SCRIPT 4: Packages Policies (RLS)
-- Segurança das encomendas
-- ========================================

-- Ativar RLS na tabela packages
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

-- Policy SELECT: Usuários veem encomendas do seu condomínio
DROP POLICY IF EXISTS "Users can view condo packages" ON packages;
CREATE POLICY "Users can view condo packages" ON packages
FOR SELECT TO authenticated
USING (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy INSERT: Usuários podem registrar encomendas no seu condomínio
DROP POLICY IF EXISTS "Users can insert packages" ON packages;
CREATE POLICY "Users can insert packages" ON packages
FOR INSERT TO authenticated
WITH CHECK (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy UPDATE: Usuários podem atualizar encomendas do seu condomínio
DROP POLICY IF EXISTS "Users can update packages" ON packages;
CREATE POLICY "Users can update packages" ON packages
FOR UPDATE TO authenticated
USING (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()))
WITH CHECK (condo_id IN (SELECT condo_id FROM subscriptions WHERE user_id = auth.uid()));

-- Policy DELETE: Apenas service_role pode deletar
DROP POLICY IF EXISTS "Service can delete packages" ON packages;
CREATE POLICY "Service can delete packages" ON packages
FOR DELETE TO service_role
USING (TRUE);

