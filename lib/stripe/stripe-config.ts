import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  appInfo: {
    name: 'Moriva',
    version: '2.0.0',
    url: 'https://moriva.com.br',
  },
})

export const STRIPE_CONFIG = {
  products: {
    pro: process.env.STRIPE_PRODUCT_PRO_ID!,
    enterprise: process.env.STRIPE_PRODUCT_ENTERPRISE_ID!,
  },
  prices: {
    pro: {
      monthly: process.env.STRIPE_PRICE_PRO_MONTHLY_ID!,
      yearly: process.env.STRIPE_PRICE_PRO_YEARLY_ID!,
    },
    enterprise: {
      monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY_ID!,
      yearly: process.env.STRIPE_PRICE_ENTERPRISE_YEARLY_ID!,
    },
  },
}
