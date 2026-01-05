import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateDropletSchema = z.object({
  professorName: z.string().min(1).optional(),
  subject: z.string().min(1).optional(),
  emailDraft: z.string().min(1).optional(),
  notes: z.string().optional(),
  status: z.enum(['pending', 'sent', 'responded', 'accepted', 'rejected']).optional(),
})

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const droplet = await prisma.droplet.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    })

    if (!droplet) {
      return NextResponse.json({ error: 'Droplet not found' }, { status: 404 })
    }

    return NextResponse.json(droplet)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = updateDropletSchema.parse(body)

    const droplet = await prisma.droplet.updateMany({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      data,
    })

    if (droplet.count === 0) {
      return NextResponse.json({ error: 'Droplet not found' }, { status: 404 })
    }

    const updatedDroplet = await prisma.droplet.findUnique({
      where: { id: params.id },
    })

    return NextResponse.json(updatedDroplet)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const droplet = await prisma.droplet.deleteMany({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    })

    if (droplet.count === 0) {
      return NextResponse.json({ error: 'Droplet not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Droplet deleted' })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

