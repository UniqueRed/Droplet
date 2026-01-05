'use client'

import { Droplet } from '@/types/droplet'

interface DashboardStatsProps {
  droplets: Droplet[]
}

export function DashboardStats({ droplets }: DashboardStatsProps) {
  const total = droplets.length
  const pending = droplets.filter((d) => d.status === 'pending').length
  const sent = droplets.filter((d) => d.status === 'sent').length
  const responded = droplets.filter((d) => d.status === 'responded').length
  const accepted = droplets.filter((d) => d.status === 'accepted').length
  const rejected = droplets.filter((d) => d.status === 'rejected').length

  const successRate =
    total > 0
      ? ((accepted / (accepted + rejected || 1)) * 100).toFixed(1)
      : '0'

  const responseRate =
    total > 0 ? ((responded / (sent || 1)) * 100).toFixed(1) : '0'

  const stats = [
    { label: 'Total Droplets', value: total },
    { label: 'Pending', value: pending },
    { label: 'Sent', value: sent },
    { label: 'Responded', value: responded },
    { label: 'Accepted', value: accepted },
    { label: 'Rejected', value: rejected },
    { label: 'Success Rate', value: `${successRate}%` },
    { label: 'Response Rate', value: `${responseRate}%` },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-lg border border-gray-200 p-4"
        >
          <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
          <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
        </div>
      ))}
    </div>
  )
}

