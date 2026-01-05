import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateEmail } from '@/lib/agents/emailAgent'
import { ProfessorProfile } from '@/lib/agents/researchAgent'
import { z } from 'zod'

const generateEmailSchema = z.object({
  professorProfile: z.object({
    id: z.string(),
    name: z.string(),
    researchSummary: z.string(),
    researchInterests: z.array(z.string()).optional(),
  }),
  studentName: z.string().optional(),
  studentBackground: z.string().optional(),
  userTemplate: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { professorProfile, studentName, studentBackground, userTemplate } =
      generateEmailSchema.parse(body)

    const email = await generateEmail({
      professorProfile: professorProfile as ProfessorProfile,
      studentName,
      studentBackground,
      userTemplate,
    })

    return NextResponse.json({ email })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error generating email:', error)
    return NextResponse.json(
      { error: 'Failed to generate email' },
      { status: 500 }
    )
  }
}

