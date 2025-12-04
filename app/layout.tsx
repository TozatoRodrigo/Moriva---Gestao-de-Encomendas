import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Moriva - Viva melhor onde você mora',
  description: 'Plataforma inteligente de gestão de encomendas para condomínios com OCR, QR Code dinâmico e notificações automáticas.',
  keywords: [
    'gestão de encomendas',
    'condomínio',
    'portaria digital',
    'QR Code',
    'OCR',
    'encomendas',
  ],
  authors: [{ name: 'Moriva' }],
  openGraph: {
    title: 'Moriva - Viva melhor onde você mora',
    description: 'Plataforma inteligente de gestão de encomendas para condomínios',
    siteName: 'Moriva',
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Moriva - Viva melhor onde você mora',
    description: 'Plataforma inteligente de gestão de encomendas para condomínios',
    creator: '@moriva',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
