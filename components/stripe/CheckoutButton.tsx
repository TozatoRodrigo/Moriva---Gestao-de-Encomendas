'use client'

import { useState } from 'react'
import { createCheckoutSession } from '@/actions/stripe-checkout'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import type { SubscriptionPlan } from '@/types/subscription.types'

interface CheckoutButtonProps {
  plan: SubscriptionPlan
  interval: 'monthly' | 'yearly'
  children: React.ReactNode
  className?: string
}

export function CheckoutButton({
  plan,
  interval,
  children,
  className,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false)

  async function handleCheckout() {
    setLoading(true)
    
    try {
      const result = await createCheckoutSession(plan, interval)
      
      if (result.error) {
        toast.error(result.error)
      } else if (result.url) {
        window.location.href = result.url
      }
    } catch (error) {
      toast.error('Erro ao iniciar checkout')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleCheckout}
      disabled={loading}
      className={className}
    >
      {loading ? 'Carregando...' : children}
    </Button>
  )
}
