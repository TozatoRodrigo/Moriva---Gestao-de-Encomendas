'use client'

import { useSubscription } from './useSubscription'
import type { SubscriptionPlan } from '@/types/subscription.types'

export function usePlan() {
  const { subscription, loading } = useSubscription()

  function isPlan(plan: SubscriptionPlan): boolean {
    if (!subscription) return false
    return subscription.plan === plan
  }

  function isFreePlan(): boolean {
    return isPlan('free')
  }

  function isProPlan(): boolean {
    return isPlan('pro')
  }

  function isEnterprisePlan(): boolean {
    return isPlan('enterprise')
  }

  return {
    plan: subscription?.plan || 'free',
    loading,
    isPlan,
    isFreePlan,
    isProPlan,
    isEnterprisePlan,
  }
}
