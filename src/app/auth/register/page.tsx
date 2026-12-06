import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { EmailAuth } from '@/src/features/auth'
import { auth } from '@/src/lib/auth'
import { LocaleStatus } from '@/src/i18n/locale-status'

export default function Register() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#fbfaf9] px-6 text-[#040403a6]">
          <p role="status">
            <LocaleStatus message="loadingSignIn" />
          </p>
        </main>
      }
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
