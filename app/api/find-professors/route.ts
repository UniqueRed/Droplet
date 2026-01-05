import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { findProfessors, enrichProfilesWithSummaries } from '@/lib/agents/researchAgent'
import { z } from 'zod'

const findProfessorsSchema = z.object({
  researchInterests: z.string().min(1),
  limit: z.number().min(1).max(20).optional().default(10),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { researchInterests, limit } = findProfessorsSchema.parse(body)

    // Find professors
    const profiles = await findProfessors({
      researchInterests,
      limit,
    })

    // Optionally enrich with summaries (this can be slow, so we might want to make it optional)
    const enrichedProfiles = await enrichProfilesWithSummaries(profiles)

    return NextResponse.json({ professors: enrichedProfiles })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error finding professors:', error)
    return NextResponse.json(
      { error: 'Failed to find professors' },
      { status: 500 }
    )
  }
}

