'use client'

import Link from 'next/link'
import { Droplet } from '@/types/droplet'

interface DropletCardProps {
  droplet: Droplet
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  sent: 'bg-blue-100 text-blue-800',
  responded: 'bg-purple-100 text-purple-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export function DropletCard({ droplet }: DropletCardProps) {
  return (
    <Link href={`/droplets/${droplet.id}`}>
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900">
            {droplet.professorName}
          </h3>
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              statusColors[droplet.status as keyof typeof statusColors] ||
              statusColors.pending
            }`}
          >
            {droplet.status}
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-2">{droplet.subject}</p>
        <p className="text-xs text-gray-500 line-clamp-2">{droplet.emailDraft}</p>
        <p className="text-xs text-gray-400 mt-4">
          {new Date(droplet.createdAt as string).toLocaleDateString()}
        </p>
      </div>
    </Link>
  )
}

