'use server'

import { sendSMS, sendWhatsApp, MESSAGE_TEMPLATES } from '@/lib/twilio'
import { sendPackageReceivedEmail, sendPackageDeliveredEmail } from '@/lib/email'
import { hasFeatureAccess } from './subscription-actions'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export interface NotificationResult {
  email?: { success: boolean; error?: string }
  sms?: { success: boolean; error?: string }
  whatsapp?: { success: boolean; error?: string }
}

/**
 * Envia notificação de encomenda recebida por todos canais disponíveis
 */
export async function notifyPackageReceived({
  email,
  phone,
  recipientName,
  recipientUnit,
  carrier,
  trackingCode,
  photoUrl,
  receivedAt,
}: {
  email?: string
  phone?: string
  recipientName: string
  recipientUnit: string
  carrier?: string
  trackingCode?: string
  photoUrl?: string
  receivedAt: string
}): Promise<NotificationResult> {
  const result: NotificationResult = {}

  // EMAIL (sempre disponível)
  if (email) {
    try {
      const emailResult = await sendPackageReceivedEmail({
        to: email,
        recipientName,
        recipientUnit,
        carrier,
        trackingCode,
        photoUrl,
        receivedAt,
      })
      result.email = emailResult
    } catch (error: any) {
      result.email = { success: false, error: error.message }
    }
  }

  // SMS (apenas Pro+)
  const hasSMS = await hasFeatureAccess('smsNotifications')
  if (hasSMS && phone) {
    const message = MESSAGE_TEMPLATES.packageReceived(
      recipientName,
      recipientUnit,
      carrier
    )
    result.sms = await sendSMS(phone, message)
  }

  // WhatsApp (apenas Pro+)
  const hasWhatsApp = await hasFeatureAccess('whatsappNotifications')
  if (hasWhatsApp && phone) {
    const message = MESSAGE_TEMPLATES.packageReceived(
      recipientName,
      recipientUnit,
      carrier
    )
    result.whatsapp = await sendWhatsApp(phone, message)
  }

  return result
}

/**
 * Envia notificação de encomenda entregue por todos canais disponíveis
 */
export async function notifyPackageDelivered({
  email,
  phone,
  recipientName,
  recipientUnit,
  pickedUpBy,
  deliveredAt,
}: {
  email?: string
  phone?: string
  recipientName: string
  recipientUnit: string
  pickedUpBy: string
  deliveredAt: string
}): Promise<NotificationResult> {
  const result: NotificationResult = {}

  const formattedDate = format(new Date(deliveredAt), "dd/MM/yyyy 'às' HH:mm", {
    locale: ptBR,
  })

  // EMAIL (sempre disponível)
  if (email) {
    try {
      const emailResult = await sendPackageDeliveredEmail({
        to: email,
        recipientName,
        recipientUnit,
        pickedUpBy,
        deliveredAt,
      })
      result.email = emailResult
    } catch (error: any) {
      result.email = { success: false, error: error.message }
    }
  }

  // SMS (apenas Pro+)
  const hasSMS = await hasFeatureAccess('smsNotifications')
  if (hasSMS && phone) {
    const message = MESSAGE_TEMPLATES.packageDelivered(
      recipientName,
      pickedUpBy,
      formattedDate
    )
    result.sms = await sendSMS(phone, message)
  }

  // WhatsApp (apenas Pro+)
  const hasWhatsApp = await hasFeatureAccess('whatsappNotifications')
  if (hasWhatsApp && phone) {
    const message = MESSAGE_TEMPLATES.packageDelivered(
      recipientName,
      pickedUpBy,
      formattedDate
    )
    result.whatsapp = await sendWhatsApp(phone, message)
  }

  return result
}

/**
 * Envia lembrete de encomenda não retirada
 */
export async function sendPackageReminder({
  email,
  phone,
  recipientName,
  recipientUnit,
  daysWaiting,
}: {
  email?: string
  phone?: string
  recipientName: string
  recipientUnit: string
  daysWaiting: number
}): Promise<NotificationResult> {
  const result: NotificationResult = {}

  // SMS (apenas Pro+)
  const hasSMS = await hasFeatureAccess('smsNotifications')
  if (hasSMS && phone) {
    const message = MESSAGE_TEMPLATES.packageReminder(
      recipientName,
      recipientUnit,
      daysWaiting
    )
    result.sms = await sendSMS(phone, message)
  }

  // WhatsApp (apenas Pro+)
  const hasWhatsApp = await hasFeatureAccess('whatsappNotifications')
  if (hasWhatsApp && phone) {
    const message = MESSAGE_TEMPLATES.packageReminder(
      recipientName,
      recipientUnit,
      daysWaiting
    )
    result.whatsapp = await sendWhatsApp(phone, message)
  }

  return result
}

