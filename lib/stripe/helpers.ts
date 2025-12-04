import type { SubscriptionPlan } from '@/types/subscription.types'

export function getPlanFromPriceId(priceId: string): SubscriptionPlan {
  if (
    priceId === process.env.STRIPE_PRICE_PRO_MONTHLY_ID ||
    priceId === process.env.STRIPE_PRICE_PRO_YEARLY_ID
  ) {
    return 'pro'
  }
  
  if (
    priceId === process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY_ID ||
    priceId === process.env.STRIPE_PRICE_ENTERPRISE_YEARLY_ID
  ) {
    return 'enterprise'
  }
  
  return 'free'
}

export function getPriceIdFromPlan(
  plan: SubscriptionPlan,
  interval: 'monthly' | 'yearly' = 'monthly'
): string {
  if (plan === 'pro') {
    return interval === 'monthly'
      ? process.env.STRIPE_PRICE_PRO_MONTHLY_ID!
      : process.env.STRIPE_PRICE_PRO_YEARLY_ID!
  }
  
  if (plan === 'enterprise') {
    return interval === 'monthly'
      ? process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY_ID!
      : process.env.STRIPE_PRICE_ENTERPRISE_YEARLY_ID!
  }
  
  throw new Error(`No price ID for plan: ${plan}`)
}
