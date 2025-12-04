import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PackageForm } from '@/components/packages/PackageForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NovaEncomenda() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        href="/dashboard/encomendas"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para encomendas
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Nova Encomenda</h1>
        <p className="text-gray-600 mt-1">
          Registre uma nova encomenda recebida na portaria
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Dados da Encomenda</CardTitle>
          <CardDescription>
            Preencha as informações da encomenda recebida
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PackageForm />
        </CardContent>
      </Card>
    </div>
  )
}

