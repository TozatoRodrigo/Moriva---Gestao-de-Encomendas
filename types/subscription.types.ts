export type SubscriptionPlan = 'free' | 'pro' | 'enterprise'

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'unpaid'

export interface SubscriptionFeatures {
  // Core features
  manualEntry: boolean
  photoUpload: boolean
  emailNotifications: boolean
  
  // Pro features
  ocrAutoFill: boolean
  dynamicQRCode: boolean
  pushNotifications: boolean
  smsNotifications: boolean
  whatsappNotifications: boolean
  advancedAnalytics: boolean
  apiAccess: boolean
  bulkImport: boolean
  customBranding: boolean
  
  // Enterprise features
  multiCondo: boolean
  whiteLabel: boolean
  erpIntegration: boolean
  iotLockers: boolean
  blockchainAudit: boolean
  dedicatedSupport: boolean
  slaGuarantee: boolean
  customIntegrations: boolean
  
  // Index signature for dynamic access
  [key: string]: boolean
}

export interface SubscriptionLimits {
  maxUnits: number
  maxPackagesPerMonth: number
  maxStorageGB: number
  maxUsers: number
  maxApiCalls: number
  historyDays: number
  
  // Index signature for dynamic access
  [key: string]: number
}

export interface Subscription {
  id: string
  user_id: string
  condo_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  stripe_price_id: string | null
  current_period_start: string
  current_period_end: string
  cancel_at_period_end: boolean
  trial_end: string | null
  limits: SubscriptionLimits
  features: SubscriptionFeatures
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface SubscriptionUsage {
  id: string
  subscription_id: string
  period_start: string
  period_end: string
  packages_count: number
  storage_used_gb: number
  active_users: number
  api_calls: number
  created_at: string
  updated_at: string
}

// Plan definitions
export const PLAN_FEATURES: Record<SubscriptionPlan, SubscriptionFeatures> = {
  free: {
    manualEntry: true,
    photoUpload: true,
    emailNotifications: true,
    ocrAutoFill: false,
    dynamicQRCode: false,
    pushNotifications: false,
    smsNotifications: false,
    whatsappNotifications: false,
    advancedAnalytics: false,
    apiAccess: false,
    bulkImport: false,
    customBranding: false,
    multiCondo: false,
    whiteLabel: false,
    erpIntegration: false,
    iotLockers: false,
    blockchainAudit: false,
    dedicatedSupport: false,
    slaGuarantee: false,
    customIntegrations: false,
  },
  pro: {
    manualEntry: true,
    photoUpload: true,
    emailNotifications: true,
    ocrAutoFill: true,
    dynamicQRCode: true,
    pushNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true,
    advancedAnalytics: true,
    apiAccess: true,
    bulkImport: true,
    customBranding: true,
    multiCondo: false,
    whiteLabel: false,
    erpIntegration: false,
    iotLockers: false,
    blockchainAudit: false,
    dedicatedSupport: false,
    slaGuarantee: false,
    customIntegrations: false,
  },
  enterprise: {
    manualEntry: true,
    photoUpload: true,
    emailNotifications: true,
    ocrAutoFill: true,
    dynamicQRCode: true,
    pushNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true,
    advancedAnalytics: true,
    apiAccess: true,
    bulkImport: true,
    customBranding: true,
    multiCondo: true,
    whiteLabel: true,
    erpIntegration: true,
    iotLockers: true,
    blockchainAudit: true,
    dedicatedSupport: true,
    slaGuarantee: true,
    customIntegrations: true,
  },
}

export const PLAN_LIMITS: Record<SubscriptionPlan, SubscriptionLimits> = {
  free: {
    maxUnits: 50,
    maxPackagesPerMonth: 100,
    maxStorageGB: 1,
    maxUsers: 2,
    maxApiCalls: 0,
    historyDays: 30,
  },
  pro: {
    maxUnits: 200,
    maxPackagesPerMonth: 1000,
    maxStorageGB: 10,
    maxUsers: 10,
    maxApiCalls: 10000,
    historyDays: -1, // unlimited
  },
  enterprise: {
    maxUnits: -1, // unlimited
    maxPackagesPerMonth: -1, // unlimited
    maxStorageGB: -1, // unlimited
    maxUsers: -1, // unlimited
    maxApiCalls: -1, // unlimited
    historyDays: -1, // unlimited
  },
}

export const FEATURE_NAMES: Record<keyof SubscriptionFeatures, string> = {
  manualEntry: 'Registro manual',
  photoUpload: 'Upload de fotos',
  emailNotifications: 'Notificações por email',
  ocrAutoFill: 'OCR Auto-preenchimento',
  dynamicQRCode: 'QR Code dinâmico',
  pushNotifications: 'Push notifications',
  smsNotifications: 'SMS',
  whatsappNotifications: 'WhatsApp',
  advancedAnalytics: 'Analytics avançado',
  apiAccess: 'Acesso à API',
  bulkImport: 'Importação em lote',
  customBranding: 'Marca personalizada',
  multiCondo: 'Múltiplos condomínios',
  whiteLabel: 'White label',
  erpIntegration: 'Integração ERP',
  iotLockers: 'Armários inteligentes',
  blockchainAudit: 'Auditoria blockchain',
  dedicatedSupport: 'Suporte dedicado',
  slaGuarantee: 'SLA garantido',
  customIntegrations: 'Integrações customizadas',
}

export const PLAN_NAMES: Record<SubscriptionPlan, string> = {
  free: 'Free',
  pro: 'Pro',
  enterprise: 'Enterprise',
}

export const PLAN_PRICES: Record<SubscriptionPlan, { monthly: number; yearly: number }> = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 299, yearly: 2990 },
  enterprise: { monthly: 999, yearly: 9990 },
}

