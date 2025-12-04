import { RegisterForm } from '@/components/auth/RegisterForm'
import Link from 'next/link'
import { Package } from 'lucide-react'

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-indigo-50 to-white px-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo and Title */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <Package className="w-8 h-8 text-indigo-600" />
            <span className="font-bold text-2xl text-gray-900">Moriva</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Comece grátis</h2>
          <p className="mt-2 text-gray-600">
            14 dias de teste grátis • Sem cartão de crédito
          </p>
        </div>

        {/* Register Form */}
        <RegisterForm />

        {/* Footer */}
        <div className="text-center text-sm">
          <span className="text-gray-600">Já tem uma conta? </span>
          <Link
            href="/auth/login"
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            Fazer login
          </Link>
        </div>
      </div>
    </div>
  )
}

