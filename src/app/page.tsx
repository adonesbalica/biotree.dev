import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { getDashboardData } from '@/src/features/links/server/queries'
import { LinksDashboard } from '@/src/features/links/ui/links-dashboard'
import { auth } from '@/src/lib/auth'
import { LocaleStatus } from '@/src/i18n/locale-status'

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen min-h-dvh items-center justify-center">
          <p role="status">
            <LocaleStatus message="loading" />
          </p>
        </main>
      }
    >
      <AuthenticatedHome />
    </Suspense>
  )
}

async function AuthenticatedHome() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    redirect('/auth/register?redirect=%2F')
  }

  if (!session.user.username) {
    redirect('/auth')
  }

  const dashboardData = await getDashboardData(session.user.id)

  return (
    <LinksDashboard
      username={session.user.username}
      userName={session.user.name}
      image={session.user.image ?? null}
      initialProfile={dashboardData.profile}
      initialLinks={dashboardData.links}
    />
  )
}
