'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createPackage, uploadPackagePhoto } from '@/actions/package-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { User, Home, Phone, Truck, FileText, Image as ImageIcon, Upload } from 'lucide-react'
import { CARRIERS } from '@/types/package.types'
import { OCRScanner } from './OCRScanner'
import type { ExtractedData } from '@/lib/ocr'

export function PackageForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string>('')
  const [formData, setFormData] = useState({
    recipient_name: '',
    recipient_unit: '',
    recipient_phone: '',
    tracking_code: '',
    carrier: '',
    description: '',
    photo_url: '',
    notes: '',
  })

  // Handler para dados extraídos do OCR
  function handleOCRData(data: ExtractedData) {
    setFormData(prev => ({
      ...prev,
      ...(data.recipientName && { recipient_name: data.recipientName }),
      ...(data.recipientUnit && { recipient_unit: data.recipientUnit }),
      ...(data.trackingCode && { tracking_code: data.trackingCode }),
      ...(data.carrier && { carrier: data.carrier }),
    }))
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string)
    }
    reader.readAsDataURL(file)

    // Upload
    setUploading(true)
    const result = await uploadPackagePhoto(file)
    
    if (result.error) {
      toast.error(result.error)
    } else if (result.url) {
      setFormData(prev => ({ ...prev, photo_url: result.url! }))
      toast.success('Foto enviada com sucesso!')
    }
    setUploading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      // Remove empty fields
      const data = Object.fromEntries(
        Object.entries(formData).filter(([_, value]) => value !== '')
      )

      const result = await createPackage(data as any)

      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Encomenda registrada com sucesso!')
        router.push('/dashboard/encomendas')
        router.refresh()
      }
    } catch (error) {
      toast.error('Erro ao registrar encomenda')
    } finally {
      setLoading(false)
    }
  }

  function updateField(field: string, value: string) {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* OCR Scanner */}
      <OCRScanner onDataExtracted={handleOCRData} />

      {/* Photo Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Foto da Encomenda
        </label>
        <div className="flex items-center gap-4">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg border border-gray-200"
            />
          ) : (
            <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
              <ImageIcon className="w-8 h-8 text-gray-400" />
            </div>
          )}
          
          <div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
                disabled={uploading}
              />
              <div className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Upload className="w-4 h-4" />
                {uploading ? 'Enviando...' : 'Escolher foto'}
              </div>
            </label>
            <p className="text-xs text-gray-500 mt-1">
              JPG, PNG ou GIF (máx. 5MB)
            </p>
          </div>
        </div>
      </div>

      {/* Recipient Name */}
      <div>
        <label htmlFor="recipient_name" className="block text-sm font-medium text-gray-700 mb-1">
          Nome do Destinatário *
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            id="recipient_name"
            type="text"
            value={formData.recipient_name}
            onChange={(e) => updateField('recipient_name', e.target.value)}
            required
            className="pl-10"
            placeholder="Ex: Maria Silva"
          />
        </div>
      </div>

      {/* Recipient Unit */}
      <div>
        <label htmlFor="recipient_unit" className="block text-sm font-medium text-gray-700 mb-1">
          Apartamento/Casa *
        </label>
        <div className="relative">
          <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            id="recipient_unit"
            type="text"
            value={formData.recipient_unit}
            onChange={(e) => updateField('recipient_unit', e.target.value)}
            required
            className="pl-10"
            placeholder="Ex: 101, Casa 5"
          />
        </div>
      </div>

      {/* Recipient Phone */}
      <div>
        <label htmlFor="recipient_phone" className="block text-sm font-medium text-gray-700 mb-1">
          Telefone (opcional)
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            id="recipient_phone"
            type="tel"
            value={formData.recipient_phone}
            onChange={(e) => updateField('recipient_phone', e.target.value)}
            className="pl-10"
            placeholder="(11) 99999-9999"
          />
        </div>
      </div>

      {/* Carrier */}
      <div>
        <label htmlFor="carrier" className="block text-sm font-medium text-gray-700 mb-1">
          Transportadora (opcional)
        </label>
        <div className="relative">
          <Truck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <select
            id="carrier"
            value={formData.carrier}
            onChange={(e) => updateField('carrier', e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="">Selecione...</option>
            {CARRIERS.map((carrier) => (
              <option key={carrier} value={carrier}>
                {carrier}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tracking Code */}
      <div>
        <label htmlFor="tracking_code" className="block text-sm font-medium text-gray-700 mb-1">
          Código de Rastreio (opcional)
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            id="tracking_code"
            type="text"
            value={formData.tracking_code}
            onChange={(e) => updateField('tracking_code', e.target.value)}
            className="pl-10"
            placeholder="Ex: BR123456789BR"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Descrição (opcional)
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => updateField('description', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          placeholder="Ex: Caixa grande, frágil"
        />
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
          Observações Internas (opcional)
        </label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => updateField('notes', e.target.value)}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          placeholder="Anotações para uso interno"
        />
      </div>

      {/* Submit Button */}
      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          disabled={loading || uploading}
          className="flex-1"
        >
          {loading ? 'Registrando...' : 'Registrar Encomenda'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={loading}
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}

