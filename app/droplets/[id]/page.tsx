import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Navbar } from '@/components/Navbar'
import { DropletDetail } from '@/components/DropletDetail'
import Link from 'next/link'
import { Button } from '@/components/Button'

export default async function DropletDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin')
  }

  const droplet = await prisma.droplet.findFirst({
    where: {
      id: params.id,
      userId: session.user.id,
    },
  })

  if (!droplet) {
    redirect('/')
  }

  // Serialize dates for client component
  const serializedDroplet = {
    ...droplet,
    createdAt: droplet.createdAt.toISOString(),
    updatedAt: droplet.updatedAt.toISOString(),
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-4">
          <Link href="/">
            <Button variant="ghost" size="sm">← Back to Dashboard</Button>
          </Link>
        </div>
        <DropletDetail droplet={serializedDroplet as any} />
      </main>
    </div>
  )
}

