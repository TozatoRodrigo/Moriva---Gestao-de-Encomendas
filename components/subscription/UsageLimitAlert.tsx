'use client'

import { useEffect, useState } from 'react'
import { checkUsageLimit } from '@/actions/subscription-actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface UsageLimitAlertProps {
  limitType: 'packages' | 'storage' | 'users' | 'apiCalls'
  showIfOk?: boolean
}

export function UsageLimitAlert({ limitType, showIfOk = false }: UsageLimitAlertProps) {
  const [usage, setUsage] = useState<{
    allowed: boolean
    current: number
    limit: number
    percentage: number
  } | null>(null)

  useEffect(() => {
    checkLimit()
  }, [limitType])

  async function checkLimit() {
    const result = await checkUsageLimit(limitType)
    const percentage = result.limit === -1 ? 0 : (result.current / result.limit) * 100
    setUsage({ ...result, percentage })
  }

  if (!usage) {
    return null
  }

  const isWarning = usage.percentage > 80
  const isDanger = usage.percentage > 95

  if (!showIfOk && usage.allowed && !isWarning) {
    return null
  }

  const limitText = usage.limit === -1 ? 'Ilimitado' : usage.limit

  const labels = {
    packages: 'Encomendas',
    storage: 'Armazenamento',
    users: 'Usuários',
    apiCalls: 'Chamadas API',
  }

  return (
    <Alert
      className={
        isDanger
          ? 'border-red-500 bg-red-50'
          : isWarning
          ? 'border-yellow-500 bg-yellow-50'
          : ''
      }
    >
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium">
              {labels[limitType]}: {usage.current} de {limitText}
            </span>
            {usage.limit !== -1 && (
              <span className="text-sm">{Math.round(usage.percentage)}%</span>
            )}
          </div>
          {usage.limit !== -1 && (
            <Progress value={usage.percentage} className="h-2" />
          )}
          {!usage.allowed && (
            <p className="text-sm text-red-600">
              Limite atingido.{' '}
              <Link href="/pricing" className="underline font-medium">
                Faça upgrade
              </Link>{' '}
              para continuar.
            </p>
          )}
        </div>
      </AlertDescription>
    </Alert>
  )
}
