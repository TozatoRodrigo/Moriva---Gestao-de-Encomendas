'use client'

import { useState } from 'react'
import { createPortalSession } from '@/actions/stripe-checkout'
import { useSubscription } from '@/hooks/useSubscription'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'
import { PLAN_NAMES, PLAN_PRICES } from '@/types/subscription.types'

export function BillingManagement() {
  const { subscription, loading } = useSubscription()
  const [loadingPortal, setLoadingPortal] = useState(false)

  async function handleManageBilling() {
    setLoadingPortal(true)
    
    try {
      const result = await createPortalSession()
      
      if (result.error) {
        toast.error(result.error)
      } else if (result.url) {
        window.location.href = result.url
      }
    } catch (error) {
      toast.error('Erro ao abrir portal de billing')
    } finally {
      setLoadingPortal(false)
    }
  }

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-100 rounded-lg"></div>
  }

  if (!subscription) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-gray-500">Nenhuma subscription ativa</p>
        </CardContent>
      </Card>
    )
  }

  const statusMap = {
    active: { label: 'Ativo', variant: 'success' as const },
    trialing: { label: 'Trial', variant: 'warning' as const },
    past_due: { label: 'Vencido', variant: 'destructive' as const },
    canceled: { label: 'Cancelado', variant: 'secondary' as const },
    unpaid: { label: 'Não pago', variant: 'destructive' as const },
  }

  const status = statusMap[subscription.status] || statusMap.active

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Plano Atual</CardTitle>
              <CardDescription>Gerencie sua assinatura</CardDescription>
            </div>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Plano</p>
              <p className="font-medium">{PLAN_NAMES[subscription.plan]}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Próxima cobrança</p>
              <p className="font-medium">
                {subscription.current_period_end
                  ? formatDate(subscription.current_period_end)
                  : '-'}
              </p>
            </div>
          </div>

          {subscription.cancel_at_period_end && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                Sua subscription será cancelada no final do período atual.
              </p>
            </div>
          )}

          <Button
            onClick={handleManageBilling}
            disabled={loadingPortal}
            className="w-full"
          >
            {loadingPortal ? 'Carregando...' : 'Gerenciar Assinatura'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
