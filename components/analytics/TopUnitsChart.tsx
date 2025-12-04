'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { UnitStats } from '@/actions/analytics-actions'

interface TopUnitsChartProps {
  data: UnitStats[]
}

export function TopUnitsChart({ data }: TopUnitsChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="horizontal">
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis type="number" stroke="#6b7280" fontSize={12} />
        <YAxis
          type="category"
          dataKey="unit"
          stroke="#6b7280"
          fontSize={12}
          width={60}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
          cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
          formatter={(value: number) => [`${value} encomendas`, 'Total']}
        />
        <Bar
          dataKey="count"
          fill="#6366f1"
          radius={[0, 8, 8, 0]}
          barSize={30}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

