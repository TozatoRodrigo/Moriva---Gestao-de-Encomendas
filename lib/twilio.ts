import twilio from 'twilio'

// Configuração do Twilio
const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER
const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'

// Cliente Twilio (apenas se credenciais existirem)
const client = accountSid && authToken ? twilio(accountSid, authToken) : null

export interface SMSResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Envia SMS usando Twilio
 */
export async function sendSMS(
  to: string,
  message: string
): Promise<SMSResult> {
  if (!client || !twilioPhoneNumber) {
    console.error('Twilio não configurado para SMS')
    return {
      success: false,
      error: 'Twilio SMS não configurado',
    }
  }

  try {
    // Formatar número para padrão internacional
    const formattedNumber = formatPhoneNumber(to)

    const result = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: formattedNumber,
    })

    return {
      success: true,
      messageId: result.sid,
    }
  } catch (error: any) {
    console.error('Erro ao enviar SMS:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

/**
 * Envia mensagem via WhatsApp usando Twilio
 */
export async function sendWhatsApp(
  to: string,
  message: string
): Promise<SMSResult> {
  if (!client) {
    console.error('Twilio não configurado para WhatsApp')
    return {
      success: false,
      error: 'Twilio WhatsApp não configurado',
    }
  }

  try {
    // Formatar número para WhatsApp
    const formattedNumber = `whatsapp:${formatPhoneNumber(to)}`

    const result = await client.messages.create({
      body: message,
      from: twilioWhatsAppNumber,
      to: formattedNumber,
    })

    return {
      success: true,
      messageId: result.sid,
    }
  } catch (error: any) {
    console.error('Erro ao enviar WhatsApp:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

/**
 * Formata número de telefone para padrão internacional
 */
function formatPhoneNumber(phone: string): string {
  // Remove caracteres não numéricos
  let cleaned = phone.replace(/\D/g, '')

  // Se começar com 0, remove
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1)
  }

  // Se não tiver código do país, adiciona +55 (Brasil)
  if (!cleaned.startsWith('55')) {
    cleaned = '55' + cleaned
  }

  // Adiciona + no início
  return '+' + cleaned
}

/**
 * Valida se número é válido para SMS/WhatsApp
 */
export function isValidPhoneNumber(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '')
  // Número brasileiro: 11 dígitos (com DDD)
  return cleaned.length >= 10 && cleaned.length <= 13
}

/**
 * Templates de mensagens
 */
export const MESSAGE_TEMPLATES = {
  packageReceived: (recipientName: string, recipientUnit: string, carrier?: string) => {
    const carrierText = carrier ? ` via ${carrier}` : ''
    return `📦 *Moriva - Nova Encomenda*\n\nOlá, ${recipientName}!\n\nSua encomenda${carrierText} chegou e está disponível para retirada na portaria.\n\n🏠 Unidade: ${recipientUnit}\n\nPor favor, retire sua encomenda o mais breve possível.\n\nAtenciosamente,\nEquipe Moriva`
  },

  packageDelivered: (recipientName: string, pickedUpBy: string, deliveredAt: string) => {
    return `✅ *Moriva - Encomenda Retirada*\n\nOlá, ${recipientName}!\n\nSua encomenda foi retirada com sucesso.\n\n👤 Retirado por: ${pickedUpBy}\n⏰ Data/Hora: ${deliveredAt}\n\nSe você não autorizou esta retirada, entre em contato imediatamente com a administração.\n\nAtenciosamente,\nEquipe Moriva`
  },

  packageReminder: (recipientName: string, recipientUnit: string, daysWaiting: number) => {
    return `⏰ *Moriva - Lembrete de Encomenda*\n\nOlá, ${recipientName}!\n\nVocê tem uma encomenda aguardando retirada há ${daysWaiting} dias na portaria.\n\n🏠 Unidade: ${recipientUnit}\n\nPor favor, retire sua encomenda para evitar devolução ao remetente.\n\nAtenciosamente,\nEquipe Moriva`
  },
}

