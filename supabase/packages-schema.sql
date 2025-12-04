-- Packages (Encomendas) table
CREATE TABLE IF NOT EXISTS packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  condo_id UUID NOT NULL,
  
  -- Recipient info
  recipient_name TEXT NOT NULL,
  recipient_unit TEXT NOT NULL, -- Apartamento/Casa
  recipient_phone TEXT,
  
  -- Package info
  tracking_code TEXT,
  carrier TEXT, -- Transportadora (Correios, Sedex, etc.)
  description TEXT,
  
  -- Photos
  photo_url TEXT, -- URL da foto no Supabase Storage
  
  -- QR Code (Feature Pro)
  qr_code_secret TEXT, -- Token criptografado para QR Code dinâmico
  qr_code_url TEXT, -- URL completa do QR Code
  
  -- Status
  status TEXT NOT NULL CHECK (status IN ('pending', 'delivered', 'returned')) DEFAULT 'pending',
  
  -- Timestamps
  received_at TIMESTAMPTZ DEFAULT NOW(),
  delivered_at TIMESTAMPTZ,
  
  -- Who registered
  registered_by UUID REFERENCES auth.users(id),
  
  -- Who picked up
  picked_up_by TEXT, -- Nome de quem retirou
  picked_up_at TIMESTAMPTZ,
  
  -- Metadata
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_packages_condo_id ON packages(condo_id);
CREATE INDEX IF NOT EXISTS idx_packages_status ON packages(status);
CREATE INDEX IF NOT EXISTS idx_packages_recipient_unit ON packages(recipient_unit);
CREATE INDEX IF NOT EXISTS idx_packages_received_at ON packages(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_packages_tracking_code ON packages(tracking_code);

-- Trigger for updated_at
DROP TRIGGER IF EXISTS update_packages_updated_at ON packages;
CREATE TRIGGER update_packages_updated_at
BEFORE UPDATE ON packages
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Function to mark package as delivered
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

-- View: Packages with statistics
CREATE OR REPLACE VIEW packages_with_stats AS
SELECT 
  p.*,
  EXTRACT(EPOCH FROM (COALESCE(p.delivered_at, NOW()) - p.received_at)) / 3600 as hours_until_delivery,
  CASE 
    WHEN p.status = 'pending' AND p.received_at < NOW() - INTERVAL '7 days' THEN true
    ELSE false
  END as is_overdue
FROM packages p;

-- Storage bucket for package photos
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

