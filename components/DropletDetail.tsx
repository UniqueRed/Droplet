'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Droplet } from '@/types/droplet'
import { Button } from './Button'
import { Textarea } from './Textarea'
import { cn } from '@/lib/utils'

interface DropletDetailProps {
  droplet: Droplet
}

const statusOptions = [
  'pending',
  'sent',
  'responded',
  'accepted',
  'rejected',
] as const

export function DropletDetail({ droplet: initialDroplet }: DropletDetailProps) {
  const router = useRouter()
  const [droplet, setDroplet] = useState(initialDroplet)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [professorName, setProfessorName] = useState(droplet.professorName)
  const [subject, setSubject] = useState(droplet.subject)
  const [emailDraft, setEmailDraft] = useState(droplet.emailDraft)
  const [notes, setNotes] = useState(droplet.notes || '')
  const [status, setStatus] = useState(droplet.status)

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`/api/droplets/${droplet.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          professorName,
          subject,
          emailDraft,
          notes: notes || undefined,
          status,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || 'Failed to update droplet')
        return
      }

      const updated = await response.json()
      setDroplet(updated)
      setIsEditing(false)
      router.refresh()
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this droplet?')) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/droplets/${droplet.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        setError('Failed to delete droplet')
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

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    sent: 'bg-blue-100 text-blue-800',
    responded: 'bg-purple-100 text-purple-800',
    accepted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  }

  const resetForm = () => {
    setProfessorName(droplet.professorName)
    setSubject(droplet.subject)
    setEmailDraft(droplet.emailDraft)
    setNotes(droplet.notes || '')
    setStatus(droplet.status)
  }

  const seamlessInputClasses =
    'w-full border-b border-gray-200 bg-transparent px-0 pb-1 text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-0'

  const seamlessSelectClasses =
    'w-full border-b border-gray-200 bg-transparent px-0 pb-1 text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-0'

  const renderContent = () => (
    <>
      <div className="flex flex-wrap items-start gap-6 border-b border-gray-200 bg-white px-6 py-5">
        <div className="flex flex-col min-w-[220px]">
          <span className="text-xs uppercase tracking-widest text-gray-500">
            Professor
          </span>
          {isEditing ? (
            <input
              id="professorName"
              value={professorName}
              onChange={(e) => setProfessorName(e.target.value)}
              required
              className={cn(
                seamlessInputClasses,
                'mt-1 text-2xl font-semibold placeholder:text-gray-400'
              )}
              placeholder="Professor name"
            />
          ) : (
            <span className="mt-1 text-2xl font-semibold text-gray-900">
              {droplet.professorName}
            </span>
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-[240px]">
          <span className="text-xs uppercase tracking-widest text-gray-500">
            Subject
          </span>
          {isEditing ? (
            <input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className={cn(
                seamlessInputClasses,
                'mt-1 text-lg font-medium placeholder:text-gray-400'
              )}
              placeholder="Email subject"
            />
          ) : (
            <span className="mt-1 text-lg font-medium text-gray-800">
              {droplet.subject}
            </span>
          )}
        </div>

        <div className="flex flex-col min-w-[160px]">
          <span className="text-xs uppercase tracking-widest text-gray-500">
            Status
          </span>
          {isEditing ? (
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className={cn(seamlessSelectClasses, 'mt-1 text-sm font-semibold')}
            >
              {statusOptions.map((opt) => (
                <option key={opt} value={opt} className="text-gray-900">
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </option>
              ))}
            </select>
          ) : (
            <span
              className={cn(
                'mt-1 inline-flex w-fit px-3 py-1 text-sm font-medium capitalize',
                statusColors[droplet.status as keyof typeof statusColors] ||
                  statusColors.pending
              )}
            >
              {droplet.status}
            </span>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {isEditing ? (
            <>
              <Button type="submit" size="sm" disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  resetForm()
                  setIsEditing(false)
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDelete}
                disabled={loading}
              >
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={loading}
              >
                Delete
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid flex-1 grid-cols-1 overflow-hidden bg-white lg:grid-cols-[3fr,1.2fr]">
        <div className="flex flex-col border-b border-gray-200 px-6 py-6 lg:border-b-0 lg:border-r">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Email Draft
          </p>
          <div className="mt-3 flex-1 overflow-hidden border border-gray-200 bg-gray-50 p-4">
            {isEditing ? (
              <Textarea
                id="emailDraft"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                required
                className="min-h-[320px] w-full border-none bg-transparent font-mono text-sm text-gray-900 focus-visible:ring-0"
              />
            ) : (
              <pre className="h-full overflow-auto whitespace-pre-wrap font-mono text-sm leading-relaxed text-gray-800">
                {droplet.emailDraft}
              </pre>
            )}
          </div>
        </div>

        <div className="flex flex-col px-6 py-6">
          <p className="text-xs uppercase tracking-widest text-gray-500">Notes</p>
          <div className="mt-3 flex-1 overflow-hidden border border-gray-200 bg-gray-50 p-4">
            {isEditing ? (
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[200px] w-full border-none bg-transparent text-sm text-gray-900 focus-visible:ring-0"
                placeholder="Research context, reminders, next steps..."
              />
            ) : droplet.notes ? (
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {droplet.notes}
              </p>
            ) : (
              <p className="text-sm text-gray-400">No notes added yet.</p>
            )}
          </div>

          <div className="mt-6 border border-gray-100 bg-white px-4 py-3">
            <p className="text-xs uppercase tracking-widest text-gray-500">
              Timeline
            </p>
            <div className="mt-2 space-y-1 text-sm text-gray-600">
              <p>Created {new Date(droplet.createdAt as string).toLocaleString()}</p>
              <p>Updated {new Date(droplet.updatedAt as string).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )

  if (isEditing) {
    return (
      <form
        onSubmit={handleUpdate}
        className="flex h-[calc(100vh-180px)] flex-col overflow-hidden border border-gray-200 bg-white shadow-sm"
      >
        {renderContent()}
      </form>
    )
  }

  return (
    <div className="flex h-[calc(100vh-180px)] flex-col overflow-hidden border border-gray-200 bg-white shadow-sm">
      {renderContent()}
    </div>
  )
}

