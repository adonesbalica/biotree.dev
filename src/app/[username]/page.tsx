import { Suspense } from 'react'
import { notFound } from 'next/navigation'

import { PublicProfilePage } from '@/src/features/links/ui/public-profile'
import { getPublicProfile } from '@/src/features/links/server/queries'
import { LocaleStatus } from '@/src/i18n/locale-status'

type ProfilePageProps = {
  params: Promise<{ username: string }>
}

export default function ProfilePage({ params }: ProfilePageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#fbfaf9] px-6 text-[#040403a6]">
          <p role="status">
            <LocaleStatus message="loadingProfile" />
          </p>
        </main>
      }
    >
      <ProfileContent params={params} />
    </Suspense>
  )
}

async function ProfileContent({ params }: ProfilePageProps) {
  const { username } = await params
  const profile = await getPublicProfile(username)

  if (!profile) {
    notFound()
  }

  return <PublicProfilePage profile={profile} />
}
