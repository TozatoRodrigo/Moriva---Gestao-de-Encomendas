'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentSubscription, checkUsageLimit, incrementUsage, hasFeatureAccess } from './subscription-actions'
import type { Package, CreatePackageInput, UpdatePackageInput } from '@/types/package.types'
import { revalidatePath } from 'next/cache'
import { sendPackageReceivedEmail, sendPackageDeliveredEmail } from '@/lib/email'
import { generateQRCodeToken, generateQRCodeUrl } from '@/lib/qrcode'

export async function getPackages(filters?: {
  status?: string
  search?: string
  limit?: number
}): Promise<{ data: Package[] | null; error: string | null }> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'Não autenticado' }
    }

    // Get user's condo
    const { data: subscription } = await getCurrentSubscription()
    if (!subscription) {
      return { data: null, error: 'Subscription não encontrada' }
    }

    let query = supabase
      .from('packages')
      .select('*')
      .eq('condo_id', subscription.condo_id)
      .order('received_at', { ascending: false })

    if (filters?.status) {
      query = query.eq('status', filters.status)
    }

    if (filters?.search) {
      query = query.or(`recipient_name.ilike.%${filters.search}%,recipient_unit.ilike.%${filters.search}%,tracking_code.ilike.%${filters.search}%`)
    }

    if (filters?.limit) {
      query = query.limit(filters.limit)
    }

    const { data, error } = await query

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function getPackage(id: string): Promise<{ data: Package | null; error: string | null }> {
  try {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function createPackage(
  input: CreatePackageInput
): Promise<{ data: Package | null; error: string | null }> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'Não autenticado' }
    }

    // Check usage limit
    const { allowed } = await checkUsageLimit('packages')
    if (!allowed) {
      return { 
        data: null, 
        error: 'Limite de encomendas atingido. Faça upgrade para continuar.' 
      }
    }

    // Get user's condo
    const { data: subscription } = await getCurrentSubscription()
    if (!subscription) {
      return { data: null, error: 'Subscription não encontrada' }
    }

    const { data, error } = await supabase
      .from('packages')
      .insert({
        ...input,
        condo_id: subscription.condo_id,
        registered_by: user.id,
        status: 'pending',
      })
      .select()
      .single()

    // Increment usage
    await incrementUsage('packages', 1)

    // Send notifications (email + SMS/WhatsApp if Pro+)
    if (data) {
      const { notifyPackageReceived } = await import('./notification-actions')
      await notifyPackageReceived({
        email: user.email,
        phone: data.recipient_phone || undefined,
        recipientName: data.recipient_name,
        recipientUnit: data.recipient_unit,
        carrier: data.carrier || undefined,
        trackingCode: data.tracking_code || undefined,
        photoUrl: data.photo_url || undefined,
        receivedAt: data.received_at,
      }).catch(err => {
        console.error('Failed to send notifications:', err)
        // Don't fail the entire operation if notifications fail
      })
    }

    revalidatePath('/dashboard/encomendas')
    
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function updatePackage(
  id: string,
  input: UpdatePackageInput
): Promise<{ data: Package | null; error: string | null }> {
  try {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('packages')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    revalidatePath('/dashboard/encomendas')
    
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function deliverPackage(
  packageId: string,
  pickedUpBy: string
): Promise<{ data: Package | null; error: string | null }> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('packages')
      .update({
        status: 'delivered',
        picked_up_by: pickedUpBy,
        picked_up_at: new Date().toISOString(),
        delivered_at: new Date().toISOString(),
      })
      .eq('id', packageId)
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    // Send delivery notifications (email + SMS/WhatsApp if Pro+)
    if (data) {
      const { notifyPackageDelivered } = await import('./notification-actions')
      await notifyPackageDelivered({
        email: user?.email,
        phone: data.recipient_phone || undefined,
        recipientName: data.recipient_name,
        recipientUnit: data.recipient_unit,
        pickedUpBy: data.picked_up_by!,
        deliveredAt: data.delivered_at!,
      }).catch(err => {
        console.error('Failed to send delivery notifications:', err)
        // Don't fail the entire operation if notifications fail
      })
    }

    revalidatePath('/dashboard/encomendas')
    
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function deletePackage(id: string): Promise<{ error: string | null }> {
  try {
    const supabase = createClient()
    
    const { error } = await supabase
      .from('packages')
      .delete()
      .eq('id', id)

    if (error) {
      return { error: error.message }
    }

    revalidatePath('/dashboard/encomendas')
    
    return { error: null }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function uploadPackagePhoto(file: File): Promise<{ url: string | null; error: string | null }> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { url: null, error: 'Não autenticado' }
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}-${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('package-photos')
      .upload(filePath, file)

    if (uploadError) {
      return { url: null, error: uploadError.message }
    }

    const { data } = supabase.storage
      .from('package-photos')
      .getPublicUrl(filePath)

    return { url: data.publicUrl, error: null }
  } catch (error: any) {
    return { url: null, error: error.message }
  }
}

