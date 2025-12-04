-- ========================================
-- SCRIPT 3 FINAL (SEM ERROS): Packages Schema
-- ========================================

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

-- Storage policies (CORRIGIDAS COM CAST!)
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
USING (bucket_id = 'package-photos' AND (owner::uuid = auth.uid() OR owner = auth.uid()::text));

DROP POLICY IF EXISTS "Users can delete their own uploads" ON storage.objects;
CREATE POLICY "Users can delete their own uploads"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'package-photos' AND (owner::uuid = auth.uid() OR owner = auth.uid()::text));

