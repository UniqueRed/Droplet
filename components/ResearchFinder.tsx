'use client'

import { useState } from 'react'
import { Button } from './Button'
import { Input } from './Input'
import { Label } from './Label'
import { Textarea } from './Textarea'
import { ProfessorCard } from './ProfessorCard'
import { ProfessorProfile } from '@/lib/agents/researchAgent'
import { MultiPageDropletForm } from './MultiPageDropletForm'

export function ResearchFinder() {
  const [researchInterests, setResearchInterests] = useState('')
  const [studentBackground, setStudentBackground] = useState('')
  const [userTemplate, setUserTemplate] = useState('')
  const [loading, setLoading] = useState(false)
  const [professors, setProfessors] = useState<ProfessorProfile[]>([])
  const [selectedProfessors, setSelectedProfessors] = useState<Set<string>>(new Set())
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setSelectedProfessors(new Set())

    try {
      const response = await fetch('/api/find-professors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          researchInterests,
          limit: 20,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || 'Failed to find professors')
        return
      }

      const data = await response.json()
      setProfessors(data.professors || [])
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleSelection = (professorId: string) => {
    const newSelected = new Set(selectedProfessors)
    if (newSelected.has(professorId)) {
      newSelected.delete(professorId)
    } else {
      newSelected.add(professorId)
    }
    setSelectedProfessors(newSelected)
  }

  const handleProceedToForms = () => {
    if (selectedProfessors.size === 0) {
      setError('Please select at least one professor')
      return
    }
    setShowForm(true)
  }

  const selectedProfiles = professors.filter((p) => selectedProfessors.has(p.id))

  if (showForm && selectedProfiles.length > 0) {
    return (
      <MultiPageDropletForm
        professors={selectedProfiles}
        researchInterests={researchInterests}
        studentBackground={studentBackground}
        userTemplate={userTemplate}
        onBack={() => setShowForm(false)}
      />
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Research Finder
        </h1>
        <p className="text-gray-600">
          Find professors and generate personalized outreach emails
        </p>
      </div>

      <form onSubmit={handleSearch} className="bg-white border border-gray-200 p-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <Label htmlFor="researchInterests">Research Interests *</Label>
          <Input
            id="researchInterests"
            value={researchInterests}
            onChange={(e) => setResearchInterests(e.target.value)}
            required
            className="mt-1"
            placeholder="e.g., machine learning, computer vision, biology (comma-separated)"
          />
          <p className="mt-1 text-xs text-gray-500">
            Enter topics separated by commas for better results
          </p>
        </div>

        <div>
          <Label htmlFor="studentBackground">Your Background (optional)</Label>
          <Textarea
            id="studentBackground"
            value={studentBackground}
            onChange={(e) => setStudentBackground(e.target.value)}
            className="mt-1"
            placeholder="Briefly describe your academic background, relevant experience, and interests"
          />
        </div>

        <div>
          <Label htmlFor="userTemplate">Email Template (optional)</Label>
          <Textarea
            id="userTemplate"
            value={userTemplate}
            onChange={(e) => setUserTemplate(e.target.value)}
            className="mt-1"
            placeholder="Optional: Provide a template or style guide for the generated emails"
          />
        </div>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Searching...' : 'Find Professors'}
        </Button>
      </form>

      {professors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-gray-900">
              Found {professors.length} Professors
            </h2>
            {selectedProfessors.size > 0 && (
              <Button onClick={handleProceedToForms}>
                Create Droplets for {selectedProfessors.size} Selected
              </Button>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Select professors you're interested in by checking the boxes, then click "Create Droplets" to proceed.
          </p>
          <div className="space-y-4">
            {professors.map((professor) => (
              <ProfessorCard
                key={professor.id}
                professor={professor}
                studentBackground={studentBackground}
                userTemplate={userTemplate}
                isSelected={selectedProfessors.has(professor.id)}
                onToggleSelection={() => handleToggleSelection(professor.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
