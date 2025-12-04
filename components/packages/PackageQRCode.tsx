'use client'

import { QRCodeSVG } from 'qrcode.react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, QrCode } from 'lucide-react'
import { FeatureGate } from '@/components/subscription/FeatureGate'

interface PackageQRCodeProps {
  qrCodeUrl: string
  packageId: string
  recipientName: string
  recipientUnit: string
}

export function PackageQRCode({
  qrCodeUrl,
  packageId,
  recipientName,
  recipientUnit,
}: PackageQRCodeProps) {
  const downloadQRCode = () => {
    const svg = document.getElementById(`qr-code-${packageId}`)
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx?.drawImage(img, 0, 0)
      
      const pngFile = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.download = `qrcode-${recipientUnit}-${recipientName}.png`
      downloadLink.href = pngFile
      downloadLink.click()
    }

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  return (
    <FeatureGate feature="dynamicQRCode" showUpgrade={false}>
      <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-700">
            <QrCode className="w-5 h-5" />
            QR Code para Retirada
          </CardTitle>
          <CardDescription>
            Use este QR Code para retirar a encomenda de forma rápida e segura
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {/* QR Code */}
          <div className="p-4 bg-white rounded-lg shadow-sm border-2 border-indigo-200">
            <QRCodeSVG
              id={`qr-code-${packageId}`}
              value={qrCodeUrl}
              size={200}
              level="H"
              includeMargin={true}
              imageSettings={{
                src: '/logo-qr.png', // Logo opcional no centro
                height: 40,
                width: 40,
                excavate: true,
              }}
            />
          </div>

          {/* Info */}
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              {recipientName} - {recipientUnit}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Válido por 30 dias
            </p>
          </div>

          {/* Download Button */}
          <Button
            onClick={downloadQRCode}
            variant="outline"
            size="sm"
            className="gap-2 border-indigo-300 text-indigo-700 hover:bg-indigo-100"
          >
            <Download className="w-4 h-4" />
            Baixar QR Code
          </Button>

          {/* Instructions */}
          <div className="text-xs text-gray-600 text-center space-y-1 mt-2">
            <p>📱 Escaneie com qualquer câmera</p>
            <p>🔒 Uso único e seguro</p>
            <p>⚡ Retirada instantânea</p>
          </div>
        </CardContent>
      </Card>
    </FeatureGate>
  )
}

