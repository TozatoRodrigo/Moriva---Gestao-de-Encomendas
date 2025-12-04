import { nanoid } from 'nanoid'
import CryptoJS from 'crypto-js'

const QR_SECRET_KEY = process.env.QR_CODE_SECRET_KEY || 'moriva-qr-secret-key-2024'

export interface QRCodeData {
  packageId: string
  timestamp: number
  nonce: string
}

/**
 * Gera um token seguro para QR Code de uma encomenda
 */
export function generateQRCodeToken(packageId: string): string {
  const data: QRCodeData = {
    packageId,
    timestamp: Date.now(),
    nonce: nanoid(16),
  }

  const jsonData = JSON.stringify(data)
  const encrypted = CryptoJS.AES.encrypt(jsonData, QR_SECRET_KEY).toString()
  
  return encrypted
}

/**
 * Valida e decodifica um token de QR Code
 */
export function validateQRCodeToken(token: string): {
  valid: boolean
  packageId?: string
  error?: string
} {
  try {
    const decrypted = CryptoJS.AES.decrypt(token, QR_SECRET_KEY).toString(
      CryptoJS.enc.Utf8
    )
    
    if (!decrypted) {
      return { valid: false, error: 'Token inválido' }
    }

    const data: QRCodeData = JSON.parse(decrypted)
    
    // Validar timestamp (QR Code válido por 30 dias)
    const now = Date.now()
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000
    
    if (now - data.timestamp > thirtyDaysInMs) {
      return { valid: false, error: 'QR Code expirado' }
    }

    return { valid: true, packageId: data.packageId }
  } catch (error) {
    console.error('Error validating QR Code:', error)
    return { valid: false, error: 'Erro ao validar QR Code' }
  }
}

/**
 * Gera a URL completa do QR Code para uma encomenda
 */
export function generateQRCodeUrl(packageId: string): string {
  const token = generateQRCodeToken(packageId)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  
  // URL encode o token
  const encodedToken = encodeURIComponent(token)
  
  return `${baseUrl}/retirar/${encodedToken}`
}

