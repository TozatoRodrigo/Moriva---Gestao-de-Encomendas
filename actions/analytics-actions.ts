'use server'

import { createClient } from '@/lib/supabase/server'
import { getCurrentSubscription } from './subscription-actions'
import { startOfMonth, endOfMonth, subMonths, format, startOfDay, endOfDay } from 'date-fns'

export interface AnalyticsOverview {
  totalPackages: number
  pendingPackages: number
  deliveredPackages: number
  returnedPackages: number
  avgDeliveryTimeHours: number
  packagesThisMonth: number
  packagesLastMonth: number
  growthRate: number
}

export interface PackageTrend {
  date: string
  received: number
  delivered: number
}

export interface CarrierStats {
  carrier: string
  count: number
  percentage: number
}

export interface UnitStats {
  unit: string
  count: number
}

/**
 * Obtém overview de analytics
 */
export async function getAnalyticsOverview(): Promise<{
  data: AnalyticsOverview | null
  error: string | null
}> {
  try {
    const supabase = createClient()
    const { data: subscription } = await getCurrentSubscription()

    if (!subscription) {
      return { data: null, error: 'Subscription não encontrada' }
    }

    const condoId = subscription.condo_id

    // Total de encomendas
    const { count: totalPackages } = await supabase
      .from('packages')
      .select('*', { count: 'exact', head: true })
      .eq('condo_id', condoId)

    // Pendentes
    const { count: pendingPackages } = await supabase
      .from('packages')
      .select('*', { count: 'exact', head: true })
      .eq('condo_id', condoId)
      .eq('status', 'pending')

    // Entregues
    const { count: deliveredPackages } = await supabase
      .from('packages')
      .select('*', { count: 'exact', head: true })
      .eq('condo_id', condoId)
      .eq('status', 'delivered')

    // Devolvidas
    const { count: returnedPackages } = await supabase
      .from('packages')
      .select('*', { count: 'exact', head: true })
      .eq('condo_id', condoId)
      .eq('status', 'returned')

    // Tempo médio de entrega (em horas)
    const { data: deliveredList } = await supabase
      .from('packages')
      .select('received_at, delivered_at')
      .eq('condo_id', condoId)
      .eq('status', 'delivered')
      .not('delivered_at', 'is', null)

    let avgDeliveryTimeHours = 0
    if (deliveredList && deliveredList.length > 0) {
      const totalHours = deliveredList.reduce((sum, pkg) => {
        const received = new Date(pkg.received_at)
        const delivered = new Date(pkg.delivered_at!)
        const diffMs = delivered.getTime() - received.getTime()
        const diffHours = diffMs / (1000 * 60 * 60)
        return sum + diffHours
      }, 0)
      avgDeliveryTimeHours = totalHours / deliveredList.length
    }

    // Este mês
    const startThisMonth = startOfMonth(new Date()).toISOString()
    const endThisMonth = endOfMonth(new Date()).toISOString()

    const { count: packagesThisMonth } = await supabase
      .from('packages')
      .select('*', { count: 'exact', head: true })
      .eq('condo_id', condoId)
      .gte('received_at', startThisMonth)
      .lte('received_at', endThisMonth)

    // Mês passado
    const lastMonth = subMonths(new Date(), 1)
    const startLastMonth = startOfMonth(lastMonth).toISOString()
    const endLastMonth = endOfMonth(lastMonth).toISOString()

    const { count: packagesLastMonth } = await supabase
      .from('packages')
      .select('*', { count: 'exact', head: true })
      .eq('condo_id', condoId)
      .gte('received_at', startLastMonth)
      .lte('received_at', endLastMonth)

    // Taxa de crescimento
    let growthRate = 0
    if (packagesLastMonth && packagesLastMonth > 0) {
      growthRate = ((packagesThisMonth || 0) - packagesLastMonth) / packagesLastMonth * 100
    } else if (packagesThisMonth && packagesThisMonth > 0) {
      growthRate = 100
    }

    return {
      data: {
        totalPackages: totalPackages || 0,
        pendingPackages: pendingPackages || 0,
        deliveredPackages: deliveredPackages || 0,
        returnedPackages: returnedPackages || 0,
        avgDeliveryTimeHours,
        packagesThisMonth: packagesThisMonth || 0,
        packagesLastMonth: packagesLastMonth || 0,
        growthRate,
      },
      error: null,
    }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

/**
 * Obtém tendência de encomendas nos últimos 30 dias
 */
export async function getPackageTrends(days: number = 30): Promise<{
  data: PackageTrend[] | null
  error: string | null
}> {
  try {
    const supabase = createClient()
    const { data: subscription } = await getCurrentSubscription()

    if (!subscription) {
      return { data: null, error: 'Subscription não encontrada' }
    }

    const condoId = subscription.condo_id
    const startDate = subMonths(new Date(), 1)

    const { data: packages, error } = await supabase
      .from('packages')
      .select('received_at, delivered_at, status')
      .eq('condo_id', condoId)
      .gte('received_at', startDate.toISOString())
      .order('received_at', { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    // Agrupar por data
    const trendMap: Record<string, { received: number; delivered: number }> = {}

    packages?.forEach((pkg) => {
      const receivedDate = format(new Date(pkg.received_at), 'yyyy-MM-dd')
      
      if (!trendMap[receivedDate]) {
        trendMap[receivedDate] = { received: 0, delivered: 0 }
      }
      
      trendMap[receivedDate].received += 1

      if (pkg.delivered_at) {
        const deliveredDate = format(new Date(pkg.delivered_at), 'yyyy-MM-dd')
        if (!trendMap[deliveredDate]) {
          trendMap[deliveredDate] = { received: 0, delivered: 0 }
        }
        trendMap[deliveredDate].delivered += 1
      }
    })

    const trends: PackageTrend[] = Object.entries(trendMap)
      .map(([date, data]) => ({
        date,
        received: data.received,
        delivered: data.delivered,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return { data: trends, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

/**
 * Obtém estatísticas por transportadora
 */
export async function getCarrierStats(): Promise<{
  data: CarrierStats[] | null
  error: string | null
}> {
  try {
    const supabase = createClient()
    const { data: subscription } = await getCurrentSubscription()

    if (!subscription) {
      return { data: null, error: 'Subscription não encontrada' }
    }

    const { data: packages, error } = await supabase
      .from('packages')
      .select('carrier')
      .eq('condo_id', subscription.condo_id)
      .not('carrier', 'is', null)

    if (error) {
      return { data: null, error: error.message }
    }

    const carrierMap: Record<string, number> = {}
    let total = 0

    packages?.forEach((pkg) => {
      if (pkg.carrier) {
        carrierMap[pkg.carrier] = (carrierMap[pkg.carrier] || 0) + 1
        total += 1
      }
    })

    const stats: CarrierStats[] = Object.entries(carrierMap)
      .map(([carrier, count]) => ({
        carrier,
        count,
        percentage: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count)

    return { data: stats, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

/**
 * Obtém estatísticas por unidade
 */
export async function getUnitStats(limit: number = 10): Promise<{
  data: UnitStats[] | null
  error: string | null
}> {
  try {
    const supabase = createClient()
    const { data: subscription } = await getCurrentSubscription()

    if (!subscription) {
      return { data: null, error: 'Subscription não encontrada' }
    }

    const { data: packages, error } = await supabase
      .from('packages')
      .select('recipient_unit')
      .eq('condo_id', subscription.condo_id)

    if (error) {
      return { data: null, error: error.message }
    }

    const unitMap: Record<string, number> = {}

    packages?.forEach((pkg) => {
      unitMap[pkg.recipient_unit] = (unitMap[pkg.recipient_unit] || 0) + 1
    })

    const stats: UnitStats[] = Object.entries(unitMap)
      .map(([unit, count]) => ({ unit, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)

    return { data: stats, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

