'use server'

import { stripe, STRIPE_CONFIG } from '@/lib/stripe/stripe-config'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { SubscriptionPlan } from '@/types/subscription.types'

export async function createCheckoutSession(
  plan: SubscriptionPlan,
  interval: 'monthly' | 'yearly' = 'monthly'
) {
  try {
    const supabase = createClient()
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { error: 'Usuário não autenticado' }
    }

    // Get price ID
    const priceId = STRIPE_CONFIG.prices[plan as 'pro' | 'enterprise'][interval]
    
    if (!priceId) {
      return { error: 'Plano inválido' }
    }

    // Create or get customer
    let customerId: string | undefined

    // Check if user already has a Stripe customer ID
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()

    if (subscription?.stripe_customer_id) {
      customerId = subscription.stripe_customer_id
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      })
      customerId = customer.id
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
      metadata: {
        userId: user.id,
        plan,
        interval,
      },
    })

    if (!session.url) {
      return { error: 'Erro ao criar sessão de checkout' }
    }

    return { url: session.url }
  } catch (error: any) {
    console.error('Error creating checkout session:', error)
    return { error: error.message || 'Erro ao criar checkout' }
  }
}

export async function createPortalSession() {
  try {
    const supabase = createClient()
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return { error: 'Usuário não autenticado' }
    }

    // Get customer ID
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()

    if (!subscription?.stripe_customer_id) {
      return { error: 'Cliente Stripe não encontrado' }
    }

    // Create portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing`,
    })

    return { url: session.url }
  } catch (error: any) {
    console.error('Error creating portal session:', error)
    return { error: error.message || 'Erro ao criar portal' }
  }
}
