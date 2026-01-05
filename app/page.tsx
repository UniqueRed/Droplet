import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Navbar } from '@/components/Navbar'
import { DashboardStats } from '@/components/DashboardStats'
import { DropletCard } from '@/components/DropletCard'
import { Button } from '@/components/Button'
import Link from 'next/link'

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin')
  }

  const droplets = await prisma.droplet.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  })

  // Serialize dates for client components
  const serializedDroplets = droplets.map((droplet) => ({
    ...droplet,
    createdAt: droplet.createdAt.toISOString(),
    updatedAt: droplet.updatedAt.toISOString(),
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <div className="flex gap-3">
              <Link href="/research">
                <Button variant="outline">Find Research</Button>
              </Link>
              <Link href="/droplets/new">
                <Button>New Droplet</Button>
              </Link>
            </div>
          </div>
          <DashboardStats droplets={serializedDroplets as any} />
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Your Droplets
          </h2>
          {serializedDroplets.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <p className="text-gray-600 mb-4">No droplets yet</p>
              <Link href="/droplets/new">
                <Button>Create your first droplet</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {serializedDroplets.map((droplet) => (
                <DropletCard key={droplet.id} droplet={droplet as any} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

