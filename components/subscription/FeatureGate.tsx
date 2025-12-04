'use client'

import { useEffect, useState } from 'react'
import { hasFeatureAccess } from '@/actions/subscription-actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Lock } from 'lucide-react'
import Link from 'next/link'
import type { SubscriptionFeatures } from '@/types/subscription.types'

interface FeatureGateProps {
  feature: keyof SubscriptionFeatures
  children: React.ReactNode
  fallback?: React.ReactNode
  showUpgrade?: boolean
}

export function FeatureGate({
  feature,
  children,
  fallback,
  showUpgrade = true,
}: FeatureGateProps) {
  const [hasAccess, setHasAccess] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAccess()
  }, [feature])

  async function checkAccess() {
    setLoading(true)
    const access = await hasFeatureAccess(feature as string)
    setHasAccess(access)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-32 bg-gray-200 rounded-lg"></div>
      </div>
    )
  }

  if (hasAccess) {
    return <>{children}</>
  }

  if (fallback) {
    return <>{fallback}</>
  }

  if (!showUpgrade) {
    return null
  }

  return (
    <Card className="border-2 border-indigo-200">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-indigo-600" />
          <CardTitle className="text-lg">Feature Premium</CardTitle>
        </div>
        <CardDescription>
          Esta funcionalidade está disponível nos planos Pro e Enterprise
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Faça upgrade para desbloquear esta e outras funcionalidades premium.
        </p>
        <div className="flex gap-2">
          <Link href="/pricing">
            <Button>Ver Planos</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
