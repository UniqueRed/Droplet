'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ProfessorProfile } from '@/lib/agents/researchAgent'
import { Button } from './Button'
import { Input } from './Input'
import { Label } from './Label'
import { Textarea } from './Textarea'

interface MultiPageDropletFormProps {
  professors: ProfessorProfile[]
  researchInterests: string
  studentBackground?: string
  userTemplate?: string
  onBack: () => void
}

export function MultiPageDropletForm({
  professors,
  researchInterests,
  studentBackground,
  userTemplate,
  onBack,
}: MultiPageDropletFormProps) {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(0)
  const [forms, setForms] = useState(
    professors.map((prof) => {
      // Build comprehensive notes with research summary and papers
      let notes = prof.researchSummary || ''
      if (prof.papers && prof.papers.length > 0) {
        notes += '\n\nPapers:\n'
        prof.papers.forEach((paper, i) => {
          notes += `${i + 1}. ${paper.title}`
          if (paper.year) notes += ` (${paper.year})`
          notes += '\n'
          if (paper.abstract) {
            notes += `   ${paper.abstract.substring(0, 200)}...\n`
          }
        })
      }
      if (prof.researchInterests && prof.researchInterests.length > 0) {
        notes += `\nResearch Interests: ${prof.researchInterests.join(', ')}`
      }

      return {
        professorId: prof.id,
        professorName: prof.name,
        subject: `Research Opportunity Inquiry - ${prof.name}`,
        emailDraft: '',
        notes: notes.trim(),
        status: 'pending' as const,
      }
    })
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [createdCount, setCreatedCount] = useState(0)

  const currentForm = forms[currentPage]
  const currentProfessor = professors[currentPage]

  const handleFieldChange = (field: string, value: string) => {
    const newForms = [...forms]
    newForms[currentPage] = {
      ...newForms[currentPage],
      [field]: value,
    }
    setForms(newForms)
  }

  const handleNext = () => {
    if (currentPage < professors.length - 1) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleCreateDroplet = async () => {
    setError('')
    setLoading(true)

    try {
      const form = forms[currentPage]
      const response = await fetch('/api/droplets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          professorName: form.professorName,
          subject: form.subject,
          emailDraft: form.emailDraft || `Dear ${form.professorName},\n\nI am writing to express my interest in your research...`,
          notes: form.notes,
          status: form.status,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || 'Failed to create droplet')
        return
      }

      setCreatedCount(createdCount + 1)

      // Auto-advance to next page if not last
      if (currentPage < professors.length - 1) {
        setTimeout(() => {
          setCurrentPage(currentPage + 1)
        }, 500)
      } else {
        // All done, go back to dashboard
        router.push('/')
        router.refresh()
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAll = async () => {
    setError('')
    setLoading(true)

    try {
      // Create all remaining droplets
      const remaining = forms.slice(currentPage)
      for (const form of remaining) {
        try {
          const response = await fetch('/api/droplets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              professorName: form.professorName,
              subject: form.subject,
              emailDraft: form.emailDraft || `Dear ${form.professorName},\n\nI am writing to express my interest in your research...`,
              notes: form.notes,
              status: form.status,
            }),
          })

          if (response.ok) {
            setCreatedCount(createdCount + 1)
          }
        } catch (err) {
          console.error(`Error creating droplet for ${form.professorName}:`, err)
        }
      }

      router.push('/')
      router.refresh()
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Create Droplets ({currentPage + 1} of {professors.length})
          </h1>
          <p className="text-gray-600 mt-1">
            {createdCount > 0 && `${createdCount} droplet${createdCount > 1 ? 's' : ''} created. `}
            Fill out details for each professor
          </p>
        </div>
        <Button variant="outline" onClick={onBack}>
          Back to Results
        </Button>
      </div>

      {/* Progress indicator */}
      <div className="flex gap-2">
        {professors.map((prof, index) => (
          <div
            key={prof.id}
            className={`flex-1 h-2 ${
              index < currentPage
                ? 'bg-green-500'
                : index === currentPage
                ? 'bg-black'
                : 'bg-gray-200'
            }`}
            title={prof.name}
          />
        ))}
      </div>

      {/* Current professor info */}
      <div className="bg-gray-50 border border-gray-200 p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          {currentProfessor.name}
        </h2>
        {currentProfessor.institution && (
          <p className="text-sm text-gray-600 mb-2">{currentProfessor.institution}</p>
        )}
        {currentProfessor.researchSummary && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Research Summary</p>
            <p className="text-sm text-gray-700">{currentProfessor.researchSummary}</p>
          </div>
        )}
        {currentProfessor.papers && currentProfessor.papers.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1">
              Papers Used ({currentProfessor.papers.length})
            </p>
            <ul className="text-xs text-gray-600 space-y-1">
              {currentProfessor.papers.map((paper, i) => (
                <li key={i}>• {paper.title}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="bg-white border border-gray-200 p-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <Label htmlFor="professorName">Professor Name</Label>
          <Input
            id="professorName"
            value={currentForm.professorName}
            onChange={(e) => handleFieldChange('professorName', e.target.value)}
            required
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="subject">Email Subject</Label>
          <Input
            id="subject"
            value={currentForm.subject}
            onChange={(e) => handleFieldChange('subject', e.target.value)}
            required
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="emailDraft">Email Draft</Label>
          <Textarea
            id="emailDraft"
            value={currentForm.emailDraft}
            onChange={(e) => handleFieldChange('emailDraft', e.target.value)}
            className="mt-1 min-h-[200px]"
            placeholder="Dear Dr. [Name],&#10;&#10;I am writing to express my interest in your research..."
          />
          <p className="mt-1 text-xs text-gray-500">
            Pre-filled with research summary. Edit as needed. Email generation will be available once LLM is set up.
          </p>
        </div>

        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={currentForm.notes}
            onChange={(e) => handleFieldChange('notes', e.target.value)}
            className="mt-1 min-h-[100px]"
            placeholder="Research interests, past work, etc."
          />
          <p className="mt-1 text-xs text-gray-500">
            Auto-filled with research summary and papers. Add any additional notes.
          </p>
        </div>

        <div className="flex gap-4 pt-4 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentPage === 0}
          >
            Previous
          </Button>
          <div className="flex-1" />
          {currentPage < professors.length - 1 ? (
            <>
              <Button
                variant="outline"
                onClick={handleNext}
              >
                Next
              </Button>
              <Button
                onClick={handleCreateDroplet}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create & Next'}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={handleCreateAll}
                disabled={loading}
              >
                Create All Remaining
              </Button>
              <Button
                onClick={handleCreateDroplet}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Droplet'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

