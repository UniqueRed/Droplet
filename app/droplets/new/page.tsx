'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Label } from '@/components/Label'
import { Textarea } from '@/components/Textarea'

export default function NewDropletPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [professorName, setProfessorName] = useState('')
  const [subject, setSubject] = useState('')
  const [emailDraft, setEmailDraft] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Pre-fill form from query parameters
    const professor = searchParams.get('professor')
    const subjectParam = searchParams.get('subject')
    const emailDraftParam = searchParams.get('emailDraft')
    const researchParam = searchParams.get('research')

    if (professor) setProfessorName(professor)
    if (subjectParam) setSubject(subjectParam)
    if (emailDraftParam) setEmailDraft(emailDraftParam)
    if (researchParam) setNotes(researchParam)
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/droplets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          professorName,
          subject,
          emailDraft,
          notes: notes || undefined,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || 'Failed to create droplet')
        return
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
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white border border-gray-200 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Create New Droplet
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="professorName">Professor Name</Label>
              <Input
                id="professorName"
                value={professorName}
                onChange={(e) => setProfessorName(e.target.value)}
                required
                className="mt-1"
                placeholder="Dr. Jane Smith"
              />
            </div>

            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                className="mt-1"
                placeholder="Research Opportunity Inquiry"
              />
            </div>

            <div>
              <Label htmlFor="emailDraft">Email Draft</Label>
              <Textarea
                id="emailDraft"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                required
                className="mt-1 min-h-[200px]"
                placeholder="Dear Dr. Smith,&#10;&#10;I am writing to express my interest in..."
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 min-h-[100px]"
                placeholder="Research interests, past work, etc."
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Droplet'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}

