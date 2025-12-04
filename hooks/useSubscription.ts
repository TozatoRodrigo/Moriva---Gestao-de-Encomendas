'use client'

import { useEffect, useState } from 'react'
import { getCurrentSubscription } from '@/actions/subscription-actions'
import type { Subscription } from '@/types/subscription.types'

export function useSubscription() {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadSubscription()
  }, [])

  async function loadSubscription() {
    setLoading(true)
    const result = await getCurrentSubscription()
    
    if (result.error) {
      setError(result.error)
    } else {
      setSubscription(result.data)
    }
    
    setLoading(false)
  }

  function hasFeature(feature: string): boolean {
    if (!subscription) return false
    return subscription.features[feature] === true
  }

  return {
    subscription,
    loading,
    error,
    hasFeature,
    reload: loadSubscription,
  }
}
