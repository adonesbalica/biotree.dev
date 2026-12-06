import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { ChooseUsername } from '@/src/features/auth'
import { auth } from '@/src/lib/auth'
import { PageLoader } from '@/src/components/page-loader'

export default function UsernamePage() {
  return (
    <Suspense
      fallback={
        <PageLoader variant="centered" message="checkingSession" />
      }
    >
      <AuthenticatedUsernamePage />
    </Suspense>
  )
}

async function AuthenticatedUsernamePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    redirect('/auth/register?redirect=%2Fauth')
  }

  if (session.user.username) {
    redirect('/dashboard')
  }

  return <ChooseUsername />
}
