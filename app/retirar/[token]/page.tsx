import { WithdrawPackageForm } from '@/components/packages/WithdrawPackageForm'
import { getPackageByQRCode } from '@/actions/qrcode-actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, Package as PackageIcon } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface PageProps {
  params: {
    token: string
  }
}

export default async function RetirarPage({ params }: PageProps) {
  const decodedToken = decodeURIComponent(params.token)
  const result = await getPackageByQRCode(decodedToken)

  if (!result.success || !result.package) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-200">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-red-700">QR Code Inválido</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              {result.error || 'Não foi possível encontrar esta encomenda.'}
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <p>Possíveis motivos:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>QR Code já foi utilizado</li>
                <li>QR Code expirado (válido por 30 dias)</li>
                <li>Link inválido ou corrompido</li>
              </ul>
            </div>
            <Link href="/dashboard/encomendas">
              <Button className="w-full">Ver Encomendas</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const pkg = result.package

  // Se já foi retirada
  if (pkg.status === 'delivered') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-green-200">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <PackageIcon className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-green-700">Encomenda Já Retirada</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-white rounded-lg p-4 space-y-2 text-left">
              <div>
                <p className="text-xs text-gray-500">Destinatário</p>
                <p className="font-medium">{pkg.recipient_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Apartamento</p>
                <p className="font-medium">{pkg.recipient_unit}</p>
              </div>
              {pkg.picked_up_by && (
                <div>
                  <p className="text-xs text-gray-500">Retirado por</p>
                  <p className="font-medium">{pkg.picked_up_by}</p>
                </div>
              )}
              {pkg.delivered_at && (
                <div>
                  <p className="text-xs text-gray-500">Data/Hora</p>
                  <p className="font-medium">
                    {new Date(pkg.delivered_at).toLocaleString('pt-BR')}
                  </p>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-600">
              Esta encomenda já foi retirada. Se você não retirou esta encomenda,
              entre em contato com a administração imediatamente.
            </p>
            <Link href="/dashboard/encomendas">
              <Button className="w-full">Ver Encomendas</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Formulário de retirada
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-indigo-200">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
            <PackageIcon className="w-8 h-8 text-indigo-600" />
          </div>
          <CardTitle className="text-indigo-700">Retirar Encomenda</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Package Info */}
          <div className="bg-white rounded-lg p-4 space-y-3 mb-6 border border-indigo-100">
            <div>
              <p className="text-xs text-gray-500 uppercase font-medium">Destinatário</p>
              <p className="font-semibold text-lg">{pkg.recipient_name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-medium">Apartamento/Casa</p>
              <p className="font-semibold">{pkg.recipient_unit}</p>
            </div>
            {pkg.carrier && (
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Transportadora</p>
                <p className="text-sm">{pkg.carrier}</p>
              </div>
            )}
            {pkg.tracking_code && (
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Código de Rastreio</p>
                <p className="text-sm font-mono">{pkg.tracking_code}</p>
              </div>
            )}
            {pkg.photo_url && (
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium mb-2">Foto da Encomenda</p>
                <img
                  src={pkg.photo_url}
                  alt="Encomenda"
                  className="w-full h-48 object-cover rounded border border-gray-200"
                />
              </div>
            )}
          </div>

          {/* Withdraw Form */}
          <WithdrawPackageForm token={decodedToken} packageId={pkg.id} />
        </CardContent>
      </Card>
    </div>
  )
}

