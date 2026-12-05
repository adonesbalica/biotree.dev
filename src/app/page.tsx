import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { auth } from '@/src/lib/auth'

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen min-h-dvh items-center justify-center">
          <p role="status">Loading…</p>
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

  return (
    <main>
      <div>Hello, {session.user.name}!</div>
    </main>
  )
}
