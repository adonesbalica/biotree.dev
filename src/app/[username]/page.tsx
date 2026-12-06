import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { PublicProfilePage } from '@/src/features/links/ui/public-profile'
import { getPublicProfile } from '@/src/features/links/server/queries'
import { PageLoader } from '@/src/components/page-loader'

type ProfilePageProps = {
  params: Promise<{ username: string }>
}

export async function generateMetadata({
  params,
}: ProfilePageProps): Promise<Metadata> {
  const { username } = await params
  const profile = await getPublicProfile(username)
  const t = await getTranslations('seo')

  if (!profile) {
    return {
      title: { absolute: 'Biotree' },
      description: t('defaultDescription'),
      robots: { index: false, follow: false },
    }
  }

  const title = t('profileTitle', { name: profile.displayName })
  const description =
    profile.bio || t('profileDescription', { name: profile.displayName })
  const profilePath = `/${encodeURIComponent(profile.username)}`
  const imagePath = `${profilePath}/opengraph-image`
  const imageAlt = t('profileImageAlt', { name: profile.displayName })

  return {
    title,
    description,
    alternates: { canonical: profilePath },
    openGraph: {
      type: 'website',
      siteName: 'Biotree',
      title,
      description,
      url: profilePath,
      images: [
        {
          url: imagePath,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imagePath],
    },
  }
}

export default function ProfilePage({ params }: ProfilePageProps) {
  return (
    <Suspense
      fallback={<PageLoader variant="profile" message="loadingProfile" />}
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
