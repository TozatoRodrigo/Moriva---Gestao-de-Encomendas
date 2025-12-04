export type PackageStatus = 'pending' | 'delivered' | 'returned'

export interface Package {
  id: string
  condo_id: string
  
  // Recipient info
  recipient_name: string
  recipient_unit: string
  recipient_phone?: string
  
  // Package info
  tracking_code?: string
  carrier?: string
  description?: string
  
  // Photos
  photo_url?: string
  
  // QR Code (Feature Pro)
  qr_code_secret?: string
  qr_code_url?: string
  
  // Status
  status: PackageStatus
  
  // Timestamps
  received_at: string
  delivered_at?: string
  
  // Who registered
  registered_by?: string
  
  // Who picked up
  picked_up_by?: string
  picked_up_at?: string
  
  // Metadata
  notes?: string
  metadata?: Record<string, any>
  
  created_at: string
  updated_at: string
}

export interface CreatePackageInput {
  recipient_name: string
  recipient_unit: string
  recipient_phone?: string
  tracking_code?: string
  carrier?: string
  description?: string
  photo_url?: string
  notes?: string
}

export interface UpdatePackageInput extends Partial<CreatePackageInput> {
  status?: PackageStatus
}

export interface DeliverPackageInput {
  package_id: string
  picked_up_by: string
}

export const CARRIERS = [
  'Correios',
  'Sedex',
  'PAC',
  'Jadlog',
  'Total Express',
  'Loggi',
  'iFood',
  'Rappi',
  'Amazon',
  'Mercado Livre',
  'Outro',
] as const

export const STATUS_LABELS: Record<PackageStatus, string> = {
  pending: 'Pendente',
  delivered: 'Entregue',
  returned: 'Devolvida',
}

export const STATUS_COLORS: Record<PackageStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  delivered: 'bg-green-100 text-green-800',
  returned: 'bg-gray-100 text-gray-800',
}

