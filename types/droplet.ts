export interface Droplet {
  id: string
  professorName: string
  subject: string
  emailDraft: string
  notes: string | null
  status: 'pending' | 'sent' | 'responded' | 'accepted' | 'rejected'
  userId: string
  createdAt: string | Date
  updatedAt: string | Date
}

