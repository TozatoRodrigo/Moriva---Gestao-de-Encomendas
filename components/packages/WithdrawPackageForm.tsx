'use client'

import { useState } from 'react'
import { withdrawPackageViaQRCode } from '@/actions/qrcode-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { CheckCircle, User } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface WithdrawPackageFormProps {
  token: string
  packageId: string
}

export function WithdrawPackageForm({ token, packageId }: WithdrawPackageFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [pickedUpBy, setPickedUpBy] = useState('')
  const [success, setSuccess] = useState(false)
  const [packageInfo, setPackageInfo] = useState<{
    recipientName: string
    recipientUnit: string
  } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!pickedUpBy.trim()) {
      toast.error('Por favor, informe quem está retirando')
      return
    }

    setLoading(true)

    const result = await withdrawPackageViaQRCode(token, pickedUpBy.trim())

    if (!result.success) {
      toast.error(result.error || 'Erro ao processar retirada')
      setLoading(false)
      return
    }

    setSuccess(true)
    setPackageInfo(result.packageInfo || null)
    toast.success('Encomenda retirada com sucesso!')
    
    // Redirect após 3 segundos
    setTimeout(() => {
      router.push('/dashboard/encomendas')
    }, 3000)
  }

  if (success && packageInfo) {
    return (
      <div className="text-center space-y-4 py-6">
        <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-green-700 mb-2">
            Retirada Confirmada!
          </h3>
          <p className="text-gray-600">
            A encomenda de <span className="font-semibold">{packageInfo.recipientName}</span>
            {' '}({packageInfo.recipientUnit}) foi retirada por{' '}
            <span className="font-semibold">{pickedUpBy}</span>
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-700">
          ✉️ Um email de confirmação foi enviado ao destinatário
        </div>
        <p className="text-xs text-gray-500">
          Redirecionando em 3 segundos...
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
        <p className="font-medium mb-1">📋 Instruções:</p>
        <ul className="space-y-1 text-xs">
          <li>• Confirme a identidade do destinatário</li>
          <li>• Informe quem está retirando a encomenda</li>
          <li>• Um email de confirmação será enviado</li>
        </ul>
      </div>

      {/* Input */}
      <div>
        <label htmlFor="pickedUpBy" className="block text-sm font-medium text-gray-700 mb-2">
          Quem está retirando? *
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            id="pickedUpBy"
            type="text"
            value={pickedUpBy}
            onChange={(e) => setPickedUpBy(e.target.value)}
            placeholder="Nome completo"
            required
            disabled={loading}
            className="pl-10"
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Informe o nome da pessoa que está retirando a encomenda
        </p>
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={loading || !pickedUpBy.trim()}
        className="w-full bg-indigo-600 hover:bg-indigo-700"
        size="lg"
      >
        {loading ? (
          <>
            <span className="animate-spin mr-2">⏳</span>
            Processando...
          </>
        ) : (
          <>
            <CheckCircle className="w-5 h-5 mr-2" />
            Confirmar Retirada
          </>
        )}
      </Button>

      {/* Security Note */}
      <p className="text-xs text-center text-gray-500">
        🔒 Este QR Code será invalidado após a retirada
      </p>
    </form>
  )
}

