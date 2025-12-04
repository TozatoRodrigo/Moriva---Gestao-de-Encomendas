'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Package as PackageIcon, User, Home, Truck, Clock, CheckCircle, QrCode } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { deliverPackage } from '@/actions/package-actions'
import { generatePackageQRCode } from '@/actions/qrcode-actions'
import { PackageQRCode } from './PackageQRCode'
import { toast } from 'sonner'
import { useState } from 'react'
import { STATUS_LABELS, STATUS_COLORS, type Package } from '@/types/package.types'
import { useSubscription } from '@/hooks/useSubscription'

interface PackageCardWithQRProps {
  package: Package
}

export function PackageCardWithQR({ package: pkg }: PackageCardWithQRProps) {
  const [delivering, setDelivering] = useState(false)
  const [generatingQR, setGeneratingQR] = useState(false)
  const [qrCodeUrl, setQrCodeUrl] = useState(pkg.qr_code_url)
  const { hasFeature } = useSubscription()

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

  async function handleGenerateQR() {
    setGeneratingQR(true)
    const result = await generatePackageQRCode(pkg.id)

    if (result.error) {
      toast.error(result.error)
    } else if (result.qrCodeUrl) {
      setQrCodeUrl(result.qrCodeUrl)
      toast.success('QR Code gerado com sucesso!')
    }
    setGeneratingQR(false)
  }

  const hasDynamicQRCode = hasFeature('dynamicQRCode')
  const showQRTab = hasDynamicQRCode && pkg.status === 'pending'

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        {showQRTab ? (
          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="info">Informações</TabsTrigger>
              <TabsTrigger value="qr">
                <QrCode className="w-4 h-4 mr-2" />
                QR Code
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-4 mt-4">
              <PackageInfo pkg={pkg} />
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
            </TabsContent>

            <TabsContent value="qr" className="mt-4">
              {qrCodeUrl ? (
                <PackageQRCode
                  qrCodeUrl={qrCodeUrl}
                  packageId={pkg.id}
                  recipientName={pkg.recipient_name}
                  recipientUnit={pkg.recipient_unit}
                />
              ) : (
                <div className="text-center py-8 space-y-4">
                  <QrCode className="w-12 h-12 text-gray-400 mx-auto" />
                  <p className="text-gray-600">QR Code não gerado ainda</p>
                  <Button onClick={handleGenerateQR} disabled={generatingQR}>
                    {generatingQR ? 'Gerando...' : 'Gerar QR Code'}
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-4">
            <PackageInfo pkg={pkg} />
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
        )}
      </CardContent>
    </Card>
  )
}

function PackageInfo({ pkg }: { pkg: Package }) {
  return (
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
      </div>
    </div>
  )
}

