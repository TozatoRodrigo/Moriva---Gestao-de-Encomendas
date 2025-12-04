import { getPackages } from '@/actions/package-actions'
import { PackageList } from '@/components/packages/PackageList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Package as PackageIcon } from 'lucide-react'
import Link from 'next/link'
import { UsageLimitAlert } from '@/components/subscription/UsageLimitAlert'

export default async function Encomendas() {
  const { data: packages, error } = await getPackages()

  const stats = {
    total: packages?.length || 0,
    pending: packages?.filter(p => p.status === 'pending').length || 0,
    delivered: packages?.filter(p => p.status === 'delivered').length || 0,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Encomendas</h1>
          <p className="text-gray-600 mt-1">
            Gerencie todas as encomendas do condomínio
          </p>
        </div>
        <Link href="/dashboard/encomendas/nova">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Nova Encomenda
          </Button>
        </Link>
      </div>

      {/* Usage Alert */}
      <UsageLimitAlert limitType="packages" />

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total
            </CardTitle>
            <PackageIcon className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Pendentes
            </CardTitle>
            <PackageIcon className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Entregues
            </CardTitle>
            <PackageIcon className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
          </CardContent>
        </Card>
      </div>

      {/* Package List */}
      {error ? (
        <Card>
          <CardContent className="py-8 text-center text-red-600">
            Erro ao carregar encomendas: {error}
          </CardContent>
        </Card>
      ) : packages && packages.length > 0 ? (
        <PackageList packages={packages} />
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <PackageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma encomenda registrada
            </h3>
            <p className="text-gray-600 mb-6">
              Comece registrando a primeira encomenda do condomínio
            </p>
            <Link href="/dashboard/encomendas/nova">
              <Button>Registrar primeira encomenda</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

