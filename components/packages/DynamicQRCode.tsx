'use client'

import { useState, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, Check, Clock, Share2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DynamicQRCodeProps {
  packageId: string
  residentName: string
  apartment: string
  onSuccess?: () => void
}

// Gera um TOTP (Time-based One-Time Password) simples
function generateTOTP(secret: string, timeStep: number = 300): string {
  const now = Math.floor(Date.now() / 1000)
  const counter = Math.floor(now / timeStep)
  const combined = `${secret}-${counter}`
  
  // Simple hash (em produção, usar crypto.subtle.digest)
  let hash = 0
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  
  return Math.abs(hash).toString(36).substring(0, 8).toUpperCase()
}

export function DynamicQRCode({
  packageId,
  residentName,
  apartment,
  onSuccess,
}: DynamicQRCodeProps) {
  const [qrCode, setQrCode] = useState('')
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutos
  const [isExpired, setIsExpired] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const generateNewQRCode = () => {
    const code = generateTOTP(packageId)
    const qrData = JSON.stringify({
      packageId,
      code,
      resident: residentName,
      apartment,
      timestamp: Date.now(),
    })
    setQrCode(qrData)
    setTimeLeft(300)
    setIsExpired(false)
  }

  useEffect(() => {
    generateNewQRCode()
  }, [packageId])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsExpired(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progress = (timeLeft / 300) * 100

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'QR Code - Retirada de Encomenda',
          text: `Use este QR Code para retirar a encomenda do apartamento ${apartment}`,
        })
      } catch (err) {
        console.log('Compartilhamento cancelado')
      }
    }
  }

  const simulateSuccess = () => {
    setShowSuccess(true)
    setTimeout(() => {
      onSuccess?.()
    }, 2000)
  }

  if (showSuccess) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <div className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center animate-bounce">
              <Check className="w-10 h-10 text-white" />
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-green-900 mb-2">
                Retirada Confirmada! 🎉
              </h3>
              <p className="text-green-700">
                Sua encomenda foi retirada com sucesso
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <CardTitle className="flex items-center justify-between">
          <span>QR Code para Retirada</span>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={handleShare}
          >
            <Share2 className="h-5 w-5" />
          </Button>
        </CardTitle>
        <div className="text-sm opacity-90 mt-2">
          Mostre este código na portaria
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Timer e Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Clock className="h-4 w-4" />
              <span>Válido por:</span>
            </div>
            <span
              className={cn(
                'text-2xl font-bold tabular-nums',
                timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-indigo-600'
              )}
            >
              {formatTime(timeLeft)}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-1000 ease-linear',
                timeLeft < 60
                  ? 'bg-red-500'
                  : timeLeft < 120
                  ? 'bg-yellow-500'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-600'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center">
          {isExpired ? (
            <div className="w-full aspect-square max-w-[280px] flex items-center justify-center bg-gray-100 rounded-2xl border-2 border-dashed border-gray-300">
              <div className="text-center p-6">
                <div className="text-4xl mb-3">⏱️</div>
                <p className="font-semibold text-gray-700 mb-2">
                  QR Code Expirado
                </p>
                <p className="text-sm text-gray-500">
                  Gere um novo código para continuar
                </p>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* QR Code com animação */}
              <div
                className={cn(
                  'p-6 bg-white rounded-2xl shadow-lg border-4 transition-all',
                  timeLeft < 60
                    ? 'border-red-300 animate-pulse'
                    : 'border-indigo-300'
                )}
              >
                <QRCodeSVG
                  value={qrCode}
                  size={240}
                  level="H"
                  includeMargin={false}
                  imageSettings={{
                    src: '/logo.png',
                    x: undefined,
                    y: undefined,
                    height: 40,
                    width: 40,
                    excavate: true,
                  }}
                />
              </div>

              {/* Scanner Animation Overlay */}
              {timeLeft > 60 && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="scanner-line" />
                </div>
              )}
            </div>
          )}

          {/* Info do Morador */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl w-full max-w-[280px]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Apartamento:</span>
              <span className="font-bold text-gray-900">{apartment}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-gray-600">Morador:</span>
              <span className="font-bold text-gray-900">{residentName}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3">
          <Button
            onClick={generateNewQRCode}
            variant="outline"
            className="flex-1"
            disabled={!isExpired && timeLeft > 60}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Gerar Novo Código
          </Button>

          {/* Botão para simular scan bem-sucedido (remover em produção) */}
          <Button
            onClick={simulateSuccess}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Check className="h-4 w-4 mr-2" />
            Simular Retirada
          </Button>
        </div>

        {/* Instruções */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            💡 Como usar
          </h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>1. Mostre este QR Code na portaria</li>
            <li>2. O porteiro irá escanear o código</li>
            <li>3. Confirme sua identidade</li>
            <li>4. Retire sua encomenda!</li>
          </ul>
        </div>
      </CardContent>

      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100%);
          }
        }

        .scanner-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(99, 102, 241, 0.5),
            transparent
          );
          animation: scan 2s linear infinite;
        }
      `}</style>
    </Card>
  )
}
