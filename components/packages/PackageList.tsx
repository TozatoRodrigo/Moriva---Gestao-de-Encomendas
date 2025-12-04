'use client'

import { useState } from 'react'
import { PackageCardWithQR } from './PackageCardWithQR'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import type { Package } from '@/types/package.types'

interface PackageListProps {
  packages: Package[]
}

export function PackageList({ packages }: PackageListProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = search === '' || 
      pkg.recipient_name.toLowerCase().includes(search.toLowerCase()) ||
      pkg.recipient_unit.toLowerCase().includes(search.toLowerCase()) ||
      pkg.tracking_code?.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === 'all' || pkg.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Buscar por nome, apartamento ou código..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            >
              <option value="all">Todos os status</option>
              <option value="pending">Pendentes</option>
              <option value="delivered">Entregues</option>
              <option value="returned">Devolvidas</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {filteredPackages.length} {filteredPackages.length === 1 ? 'encomenda' : 'encomendas'}
      </div>

      {/* Package Cards */}
      <div className="grid gap-4">
        {filteredPackages.map((pkg) => (
          <PackageCardWithQR key={pkg.id} package={pkg} />
        ))}
      </div>

      {filteredPackages.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-gray-500">
            Nenhuma encomenda encontrada com os filtros aplicados
          </CardContent>
        </Card>
      )}
    </div>
  )
}

