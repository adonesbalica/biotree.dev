import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { EmailAuth } from '@/src/features/auth'
import { auth } from '@/src/lib/auth'
import { PageLoader } from '@/src/components/page-loader'

export default function Register() {
  return (
    <Suspense
      fallback={<PageLoader variant="centered" message="loadingSignIn" />}
    >
      <RegisterContent />
    </Suspense>
  )
}

async function RegisterContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (session) {
    redirect('/auth')
  }

  return <EmailAuth />
}
