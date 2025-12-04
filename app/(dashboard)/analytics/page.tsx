import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard'
import { FeatureGate } from '@/components/subscription/FeatureGate'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3 } from 'lucide-react'

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            Analytics
          </h1>
          <p className="text-gray-600 mt-1">
            Métricas e insights sobre as encomendas do condomínio
          </p>
        </div>
      </div>

      {/* Dashboard */}
      <FeatureGate feature="advancedAnalytics">
        <AnalyticsDashboard />
      </FeatureGate>
    </div>
  )
}

