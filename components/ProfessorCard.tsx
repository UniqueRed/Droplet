'use client'

import { useState } from 'react'
import { ProfessorProfile } from '@/lib/agents/researchAgent'
import { Button } from './Button'

interface ProfessorCardProps {
  professor: ProfessorProfile
  studentBackground?: string
  userTemplate?: string
  isSelected: boolean
  onToggleSelection: () => void
}

export function ProfessorCard({
  professor,
  isSelected,
  onToggleSelection,
}: ProfessorCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={`bg-white border-2 p-6 ${isSelected ? 'border-black' : 'border-gray-200'}`}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 pt-1">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelection}
            className="w-5 h-5 border-gray-300 cursor-pointer"
          />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-1">
                {professor.name}
              </h3>
              {professor.institution && (
                <p className="text-sm text-gray-600 mb-2">{professor.institution}</p>
              )}
              {professor.department && (
                <p className="text-xs text-gray-500">{professor.department}</p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Collapse' : 'View Details'}
            </Button>
          </div>

          {professor.researchInterests && professor.researchInterests.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-1">Research Interests</p>
              <div className="flex flex-wrap gap-2">
                {professor.researchInterests.slice(0, 5).map((interest, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-700"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {professor.researchSummary && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-1">Research Summary</p>
              <p className="text-sm text-gray-700 line-clamp-3">
                {professor.researchSummary}
              </p>
            </div>
          )}

          {expanded && (
            <div className="mt-4 space-y-4 border-t border-gray-200 pt-4">
              {professor.bio && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Bio</p>
                  <p className="text-sm text-gray-700">{professor.bio}</p>
                </div>
              )}

              {professor.researchSummary && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Full Research Summary</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {professor.researchSummary}
                  </p>
                </div>
              )}

              {professor.papers && professor.papers.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">
                    Papers Used for Summary ({professor.papers.length})
                  </p>
                  <div className="space-y-2">
                    {professor.papers.map((paper, i) => (
                      <div key={i} className="bg-gray-50 p-3">
                        <p className="text-sm font-medium text-gray-900">
                          {paper.title}
                        </p>
                        {paper.abstract && (
                          <p className="text-xs text-gray-600 mt-1 line-clamp-3">
                            {paper.abstract}
                          </p>
                        )}
                        <div className="flex gap-4 mt-2 text-xs text-gray-500">
                          {paper.year && <span>Year: {paper.year}</span>}
                          {paper.citationCount !== undefined && (
                            <span>Citations: {paper.citationCount}</span>
                          )}
                          {paper.url && (
                            <a
                              href={paper.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              View Paper
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {professor.email && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Contact</p>
                  <a
                    href={`mailto:${professor.email}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {professor.email}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
