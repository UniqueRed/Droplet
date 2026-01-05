import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { summarizeResearch } from '@/lib/agents/researchAgent'
import { ProfessorProfile } from '@/lib/agents/researchAgent'
import { z } from 'zod'

const summarizeSchema = z.object({
  professorProfile: z.object({
    id: z.string(),
    name: z.string(),
    papers: z.array(z.any()),
    bio: z.string().optional(),
    researchInterests: z.array(z.string()).optional(),
  }),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { professorProfile } = summarizeSchema.parse(body)

    const summary = await summarizeResearch(professorProfile as ProfessorProfile)

    return NextResponse.json({ summary })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error summarizing research:', error)
    return NextResponse.json(
      { error: 'Failed to summarize research' },
      { status: 500 }
    )
  }
}

