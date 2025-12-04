'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scan, Upload, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { processImageForPackage, validateExtractedData, type ExtractedData } from '@/lib/ocr'
import { toast } from 'sonner'
import { FeatureGate } from '@/components/subscription/FeatureGate'

interface OCRScannerProps {
  onDataExtracted: (data: ExtractedData) => void
}

export function OCRScanner({ onDataExtracted }: OCRScannerProps) {
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<ExtractedData | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione uma imagem')
      return
    }

    // Validar tamanho (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagem muito grande. Máximo 5MB')
      return
    }

    // Preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)

    // Processar OCR
    setProcessing(true)
    setResult(null)

    try {
      const extracted = await processImageForPackage(file)
      const validated = validateExtractedData(extracted)
      
      setResult(validated)

      if (validated.confidence > 0) {
        toast.success('Dados extraídos com sucesso!', {
          description: `Confiança: ${validated.confidence.toFixed(0)}%`,
        })
        
        // Preencher formulário
        onDataExtracted(validated)
      } else {
        toast.warning('Não foi possível extrair dados automaticamente', {
          description: 'Preencha manualmente os campos',
        })
      }
    } catch (error) {
      console.error('Erro no OCR:', error)
      toast.error('Erro ao processar imagem', {
        description: 'Tente novamente ou preencha manualmente',
      })
    } finally {
      setProcessing(false)
    }
  }

  return (
    <FeatureGate feature="ocrAutoFill" showUpgrade={false}>
      <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-700">
            <Scan className="w-5 h-5" />
            OCR Auto-preenchimento
          </CardTitle>
          <CardDescription>
            Tire uma foto da etiqueta para preencher automaticamente
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload Button */}
          <div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={processing}
              />
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2 border-purple-300 text-purple-700 hover:bg-purple-100"
                disabled={processing}
                asChild
              >
                <span>
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Escanear Etiqueta
                    </>
                  )}
                </span>
              </Button>
            </label>
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="rounded-lg border-2 border-purple-200 overflow-hidden">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-48 object-contain bg-white"
              />
            </div>
          )}

          {/* Results */}
          {result && result.confidence > 0 && (
            <div className="space-y-3 bg-white rounded-lg p-4 border border-purple-200">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm text-gray-700">Dados Extraídos</h4>
                <div className="flex items-center gap-2">
                  {result.confidence >= 70 ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : result.confidence >= 40 ? (
                    <CheckCircle className="w-4 h-4 text-yellow-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className="text-xs font-medium text-gray-600">
                    {result.confidence.toFixed(0)}% confiança
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {result.recipientName && (
                  <div>
                    <span className="text-gray-500">Nome:</span>{' '}
                    <span className="font-medium">{result.recipientName}</span>
                  </div>
                )}
                {result.recipientUnit && (
                  <div>
                    <span className="text-gray-500">Unidade:</span>{' '}
                    <span className="font-medium">{result.recipientUnit}</span>
                  </div>
                )}
                {result.trackingCode && (
                  <div>
                    <span className="text-gray-500">Código:</span>{' '}
                    <span className="font-medium font-mono">{result.trackingCode}</span>
                  </div>
                )}
                {result.carrier && (
                  <div>
                    <span className="text-gray-500">Transportadora:</span>{' '}
                    <span className="font-medium">{result.carrier}</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-purple-600 bg-purple-50 rounded px-2 py-1">
                ℹ️ Revise os dados antes de salvar
              </p>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700 space-y-1">
            <p className="font-medium">📸 Dicas para melhor resultado:</p>
            <ul className="list-disc list-inside space-y-0.5 pl-2">
              <li>Tire foto clara e bem iluminada</li>
              <li>Foque na etiqueta da encomenda</li>
              <li>Evite sombras e reflexos</li>
              <li>Mantenha a câmera paralela à etiqueta</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </FeatureGate>
  )
}

