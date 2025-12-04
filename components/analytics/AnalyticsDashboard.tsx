'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Package, TrendingUp, TrendingDown, Clock, Truck, Home } from 'lucide-react'
import {
  getAnalyticsOverview,
  getPackageTrends,
  getCarrierStats,
  getUnitStats,
  type AnalyticsOverview,
  type PackageTrend,
  type CarrierStats,
  type UnitStats,
} from '@/actions/analytics-actions'
import { PackageTrendChart } from './PackageTrendChart'
import { CarrierPieChart } from './CarrierPieChart'
import { TopUnitsChart } from './TopUnitsChart'

export function AnalyticsDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null)
  const [trends, setTrends] = useState<PackageTrend[] | null>(null)
  const [carriers, setCarriers] = useState<CarrierStats[] | null>(null)
  const [units, setUnits] = useState<UnitStats[] | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      
      const [overviewResult, trendsResult, carriersResult, unitsResult] = await Promise.all([
        getAnalyticsOverview(),
        getPackageTrends(30),
        getCarrierStats(),
        getUnitStats(10),
      ])

      if (overviewResult.data) setOverview(overviewResult.data)
      if (trendsResult.data) setTrends(trendsResult.data)
      if (carriersResult.data) setCarriers(carriersResult.data)
      if (unitsResult.data) setUnits(unitsResult.data)

      setLoading(false)
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!overview) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          Erro ao carregar analytics
        </CardContent>
      </Card>
    )
  }

  const growthColor = overview.growthRate >= 0 ? 'text-green-600' : 'text-red-600'
  const GrowthIcon = overview.growthRate >= 0 ? TrendingUp : TrendingDown

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Packages */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total de Encomendas
            </CardTitle>
            <Package className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{overview.totalPackages}</div>
            <p className="text-xs text-gray-500 mt-1">Desde o início</p>
          </CardContent>
        </Card>

        {/* Pending */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Aguardando Retirada
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {overview.pendingPackages}
            </div>
            <p className="text-xs text-gray-500 mt-1">Encomendas pendentes</p>
          </CardContent>
        </Card>

        {/* Delivered */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Entregues
            </CardTitle>
            <Package className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {overview.deliveredPackages}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {((overview.deliveredPackages / overview.totalPackages) * 100).toFixed(1)}% do total
            </p>
          </CardContent>
        </Card>

        {/* Avg Delivery Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Tempo Médio
            </CardTitle>
            <Clock className="w-4 h-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-indigo-600">
              {overview.avgDeliveryTimeHours.toFixed(1)}h
            </div>
            <p className="text-xs text-gray-500 mt-1">Até retirada</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Comparison */}
      <Card className="border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Este Mês vs Mês Anterior</span>
            <div className={`flex items-center gap-2 ${growthColor}`}>
              <GrowthIcon className="w-5 h-5" />
              <span className="font-bold text-xl">
                {overview.growthRate >= 0 ? '+' : ''}
                {overview.growthRate.toFixed(1)}%
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Este Mês</p>
              <p className="text-2xl font-bold text-indigo-600">
                {overview.packagesThisMonth}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Mês Anterior</p>
              <p className="text-2xl font-bold text-gray-700">
                {overview.packagesLastMonth}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trends Chart */}
      {trends && trends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tendência (Últimos 30 dias)</CardTitle>
            <CardDescription>
              Encomendas recebidas vs entregues por dia
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PackageTrendChart data={trends} />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Carrier Stats */}
        {carriers && carriers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-indigo-600" />
                Transportadoras
              </CardTitle>
              <CardDescription>
                Distribuição por transportadora
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CarrierPieChart data={carriers} />
            </CardContent>
          </Card>
        )}

        {/* Top Units */}
        {units && units.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="w-5 h-5 text-indigo-600" />
                Unidades Mais Ativas
              </CardTitle>
              <CardDescription>
                Top 10 apartamentos/casas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TopUnitsChart data={units} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

