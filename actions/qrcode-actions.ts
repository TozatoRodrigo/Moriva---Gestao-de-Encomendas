'use server'

import { createClient } from '@/lib/supabase/server'
import { validateQRCodeToken, generateQRCodeToken, generateQRCodeUrl } from '@/lib/qrcode'
import { sendPackageDeliveredEmail } from '@/lib/email'
import { revalidatePath } from 'next/cache'

/**
 * Gera ou atualiza o QR Code de uma encomenda
 */
export async function generatePackageQRCode(packageId: string): Promise<{
  success: boolean
  qrCodeUrl?: string
  error?: string
}> {
  try {
    const supabase = createClient()
    
    // Verificar se a encomenda existe e está pendente
    const { data: pkg, error: fetchError } = await supabase
      .from('packages')
      .select('*')
      .eq('id', packageId)
      .single()

    if (fetchError || !pkg) {
      return { success: false, error: 'Encomenda não encontrada' }
    }

    if (pkg.status !== 'pending') {
      return { success: false, error: 'Encomenda já foi retirada' }
    }

    // Gerar novo token
    const qrCodeSecret = generateQRCodeToken(packageId)
    const qrCodeUrl = generateQRCodeUrl(packageId)

    // Salvar no banco
    const { error: updateError } = await supabase
      .from('packages')
      .update({
        qr_code_secret: qrCodeSecret,
        qr_code_url: qrCodeUrl,
      })
      .eq('id', packageId)

    if (updateError) {
      return { success: false, error: updateError.message }
    }

    revalidatePath('/dashboard/encomendas')
    
    return { success: true, qrCodeUrl }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Valida e processa a retirada via QR Code
 */
export async function withdrawPackageViaQRCode(
  token: string,
  pickedUpBy: string
): Promise<{
  success: boolean
  packageInfo?: {
    recipientName: string
    recipientUnit: string
  }
  error?: string
}> {
  try {
    // Validar token
    const validation = validateQRCodeToken(token)
    
    if (!validation.valid) {
      return { success: false, error: validation.error || 'QR Code inválido' }
    }

    const supabase = createClient()
    
    // Buscar encomenda
    const { data: pkg, error: fetchError } = await supabase
      .from('packages')
      .select('*')
      .eq('id', validation.packageId)
      .single()

    if (fetchError || !pkg) {
      return { success: false, error: 'Encomenda não encontrada' }
    }

    // Verificar se já foi retirada
    if (pkg.status === 'delivered') {
      return {
        success: false,
        error: 'Esta encomenda já foi retirada anteriormente',
      }
    }

    // Verificar se o QR Code corresponde
    if (pkg.qr_code_secret !== token) {
      return { success: false, error: 'QR Code inválido ou expirado' }
    }

    // Marcar como entregue
    const now = new Date().toISOString()
    const { error: updateError } = await supabase
      .from('packages')
      .update({
        status: 'delivered',
        picked_up_by: pickedUpBy,
        picked_up_at: now,
        delivered_at: now,
        qr_code_secret: null, // Invalidar QR Code após uso
      })
      .eq('id', pkg.id)

    if (updateError) {
      return { success: false, error: updateError.message }
    }

    // Enviar email de confirmação
    const { data: { user } } = await supabase.auth.getUser()
    if (user?.email) {
      await sendPackageDeliveredEmail({
        to: user.email,
        recipientName: pkg.recipient_name,
        recipientUnit: pkg.recipient_unit,
        pickedUpBy,
        deliveredAt: now,
      }).catch(err => {
        console.error('Failed to send delivery email:', err)
      })
    }

    revalidatePath('/dashboard/encomendas')
    
    return {
      success: true,
      packageInfo: {
        recipientName: pkg.recipient_name,
        recipientUnit: pkg.recipient_unit,
      },
    }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Obtém informações da encomenda pelo QR Code (sem marcar como retirada)
 */
export async function getPackageByQRCode(token: string): Promise<{
  success: boolean
  package?: any
  error?: string
}> {
  try {
    const validation = validateQRCodeToken(token)
    
    if (!validation.valid) {
      return { success: false, error: validation.error || 'QR Code inválido' }
    }

    const supabase = createClient()
    
    const { data: pkg, error: fetchError } = await supabase
      .from('packages')
      .select('*')
      .eq('id', validation.packageId)
      .single()

    if (fetchError || !pkg) {
      return { success: false, error: 'Encomenda não encontrada' }
    }

    return { success: true, package: pkg }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

