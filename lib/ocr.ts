import { createWorker, PSM } from 'tesseract.js'

export interface OCRResult {
  text: string
  confidence: number
}

export interface ExtractedData {
  recipientName?: string
  recipientUnit?: string
  trackingCode?: string
  carrier?: string
  confidence: number
}

// Padrões de regex para extração
const PATTERNS = {
  // Códigos de rastreio comuns
  trackingCode: [
    /[A-Z]{2}\d{9}BR/gi, // Correios (ex: BR123456789BR)
    /\d{13}/g, // 13 dígitos
    /[A-Z0-9]{10,20}/g, // Alfanumérico 10-20 chars
  ],
  
  // Transportadoras conhecidas
  carriers: [
    'CORREIOS',
    'SEDEX',
    'PAC',
    'JADLOG',
    'TOTAL EXPRESS',
    'LOGGI',
    'MERCADO LIVRE',
    'AMAZON',
    'IFOOD',
    'RAPPI',
  ],
  
  // Padrões de apartamento/unidade
  unit: [
    /(?:AP|APTO|APT|APARTAMENTO)[:\s]*(\d{1,4}[A-Z]?)/gi,
    /(?:UNIDADE|UN)[:\s]*(\d{1,4}[A-Z]?)/gi,
    /(?:CASA|CS)[:\s]*(\d{1,4}[A-Z]?)/gi,
    /\b(?:BL|BLOCO)[:\s]*([A-Z])\s*(?:AP|APTO)[:\s]*(\d{1,4})\b/gi,
  ],
}

/**
 * Extrai texto de uma imagem usando OCR
 */
export async function extractTextFromImage(
  imageFile: File | string
): Promise<OCRResult> {
  const worker = await createWorker('por+eng') // Português e Inglês
  
  try {
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.AUTO,
    })

    const { data } = await worker.recognize(imageFile)
    
    return {
      text: data.text,
      confidence: data.confidence,
    }
  } finally {
    await worker.terminate()
  }
}

/**
 * Extrai dados estruturados do texto reconhecido
 */
export function extractDataFromText(text: string): ExtractedData {
  const upperText = text.toUpperCase()
  const lines = text.split('\n').filter(line => line.trim().length > 0)
  
  const extracted: ExtractedData = {
    confidence: 0,
  }

  // Extrair código de rastreio
  for (const pattern of PATTERNS.trackingCode) {
    const match = text.match(pattern)
    if (match) {
      extracted.trackingCode = match[0]
      break
    }
  }

  // Identificar transportadora
  for (const carrier of PATTERNS.carriers) {
    if (upperText.includes(carrier)) {
      extracted.carrier = carrier.charAt(0) + carrier.slice(1).toLowerCase()
      break
    }
  }

  // Extrair unidade/apartamento
  for (const pattern of PATTERNS.unit) {
    const match = text.match(pattern)
    if (match) {
      if (match.length >= 3) {
        // Bloco + Apto (ex: BL A AP 101)
        extracted.recipientUnit = `${match[1]} - ${match[2]}`
      } else if (match.length >= 2) {
        // Apenas número
        extracted.recipientUnit = match[1]
      }
      break
    }
  }

  // Tentar extrair nome (primeira linha que parece um nome)
  for (const line of lines) {
    const trimmed = line.trim()
    // Nome geralmente tem 2+ palavras, cada uma com 3+ letras
    const words = trimmed.split(/\s+/)
    if (
      words.length >= 2 &&
      words.every(w => /^[A-Za-zÀ-ÿ]{2,}$/.test(w)) &&
      trimmed.length >= 6 &&
      trimmed.length <= 50
    ) {
      extracted.recipientName = trimmed
      break
    }
  }

  // Calcular confiança baseado no que foi extraído
  let confidence = 0
  if (extracted.trackingCode) confidence += 30
  if (extracted.carrier) confidence += 25
  if (extracted.recipientUnit) confidence += 25
  if (extracted.recipientName) confidence += 20
  
  extracted.confidence = confidence

  return extracted
}

/**
 * Processa imagem e extrai dados estruturados
 */
export async function processImageForPackage(
  imageFile: File | string
): Promise<ExtractedData> {
  try {
    const { text, confidence: ocrConfidence } = await extractTextFromImage(imageFile)
    const extracted = extractDataFromText(text)
    
    // Ajustar confiança baseado na qualidade do OCR
    extracted.confidence = (extracted.confidence + ocrConfidence) / 2
    
    return extracted
  } catch (error) {
    console.error('Erro no processamento OCR:', error)
    return {
      confidence: 0,
    }
  }
}

/**
 * Valida e limpa dados extraídos
 */
export function validateExtractedData(data: ExtractedData): ExtractedData {
  const validated = { ...data }

  // Limpar e validar nome
  if (validated.recipientName) {
    validated.recipientName = validated.recipientName
      .trim()
      .replace(/\s+/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }

  // Limpar e validar unidade
  if (validated.recipientUnit) {
    validated.recipientUnit = validated.recipientUnit
      .trim()
      .toUpperCase()
      .replace(/\s+/g, ' ')
  }

  // Limpar código de rastreio
  if (validated.trackingCode) {
    validated.trackingCode = validated.trackingCode
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
  }

  return validated
}

