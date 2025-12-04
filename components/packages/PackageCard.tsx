'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package as PackageIcon, User, Home, Truck, Clock, CheckCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { deliverPackage } from '@/actions/package-actions'
import { toast } from 'sonner'
import { useState } from 'react'
import { STATUS_LABELS, STATUS_COLORS, type Package } from '@/types/package.types'

interface PackageCardProps {
  package: Package
}

export function PackageCard({ package: pkg }: PackageCardProps) {
  const [delivering, setDelivering] = useState(false)

  async function handleDeliver() {
    const pickedUpBy = prompt('Nome de quem está retirando:')
    if (!pickedUpBy) return

    setDelivering(true)
    const result = await deliverPackage(pkg.id, pickedUpBy)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Encomenda marcada como entregue!')
    }
    setDelivering(false)
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Photo */}
          {pkg.photo_url && (
            <div className="flex-shrink-0">
              <img
                src={pkg.photo_url}
                alt="Foto da encomenda"
                className="w-32 h-32 object-cover rounded-lg border border-gray-200"
              />
            </div>
          )}

          {/* Info */}
          <div className="flex-1 space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <PackageIcon className="w-5 h-5 text-indigo-600" />
                  {pkg.recipient_name}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                  <span className="flex items-center gap-1">
                    <Home className="w-4 h-4" />
                    {pkg.recipient_unit}
                  </span>
                  {pkg.recipient_phone && (
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {pkg.recipient_phone}
                    </span>
                  )}
                </div>
              </div>
              <Badge className={STATUS_COLORS[pkg.status]}>
                {STATUS_LABELS[pkg.status]}
              </Badge>
            </div>

            {/* Details */}
            <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
              {pkg.tracking_code && (
                <div className="flex items-center gap-1">
                  <Truck className="w-4 h-4" />
                  <span>Código: {pkg.tracking_code}</span>
                </div>
              )}
              {pkg.carrier && (
                <div className="flex items-center gap-1">
                  <Truck className="w-4 h-4" />
                  <span>{pkg.carrier}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>Recebida: {formatDate(pkg.received_at)}</span>
              </div>
              {pkg.delivered_at && (
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Entregue: {formatDate(pkg.delivered_at)}</span>
                </div>
              )}
            </div>

            {pkg.description && (
              <p className="text-sm text-gray-600">{pkg.description}</p>
            )}

            {pkg.picked_up_by && (
              <div className="text-sm text-gray-600">
                Retirado por: <span className="font-medium">{pkg.picked_up_by}</span>
              </div>
            )}

            {/* Actions */}
            {pkg.status === 'pending' && (
              <div className="pt-2">
                <Button
                  onClick={handleDeliver}
                  disabled={delivering}
                  size="sm"
                  className="gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  {delivering ? 'Processando...' : 'Marcar como entregue'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

