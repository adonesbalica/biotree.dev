import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { LanguageSwitcher } from '@/src/i18n/language-switcher'
import type { PublicProfile } from '../model/schemas'
import { LinkIcon } from './link-icon'
import { ProfileAvatar } from './profile-avatar'

export function PublicProfilePage({ profile }: { profile: PublicProfile }) {
  const t = useTranslations('publicProfile')

  return (
    <main className="flex min-h-screen min-h-dvh justify-center bg-[#fbfaf9] px-4 py-10 text-[#040403e5] sm:px-5 sm:py-20">
      <section
        aria-label={t('linksFor', { name: profile.displayName })}
        className="w-full max-w-[600px]"
      >
        <div className="mb-5 flex justify-end">
          <LanguageSwitcher />
        </div>
        <header className="mb-9 flex flex-col items-center text-center">
          <ProfileAvatar
            image={profile.image}
            displayName={profile.displayName}
          />
          <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.03em]">
            {profile.displayName}
          </h1>
          <p className="mt-1 text-sm text-[#040403a6]">@{profile.username}</p>
          {profile.bio ? (
            <p className="mt-4 max-w-[38ch] whitespace-pre-wrap text-base leading-relaxed text-[#040403a6]">
              {profile.bio}
            </p>
          ) : null}
        </header>

        {profile.links.length ? (
          <ul className="space-y-3">
            {profile.links.map((item) => (
              <li key={item.id}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-[#04040324] bg-white px-4 py-3 text-center text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:border-[#04040340] hover:shadow-[0_8px_24px_rgba(4,4,3,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] sm:px-6 sm:py-4 sm:text-base"
                >
                  <span className="grid size-6 shrink-0 place-items-center">
                    <LinkIcon icon={item.icon} url={item.url} size="small" />
                  </span>
                  <span className="min-w-0 flex-1 break-words">{item.title}</span>
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center text-lg leading-none text-[#040403a6] transition-transform group-hover:translate-x-0.5"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-[#04040324] bg-white/70 px-6 py-10 text-center text-sm text-[#040403a6]">
            {t('empty')}
          </p>
        )}

        <footer className="mt-12 text-center">
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-[#040403a6] transition hover:text-[#040403e5]"
          >
            <span
              aria-hidden="true"
              className="grid size-5 place-items-center rounded-full bg-[#43e660] text-[10px] text-[#141414]"
            >
              b
            </span>
            {t('madeWith')}
          </Link>
        </footer>
      </section>
    </main>
  )
}
