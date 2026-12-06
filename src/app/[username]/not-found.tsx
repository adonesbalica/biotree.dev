import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { LanguageSwitcher } from '@/src/i18n/language-switcher'

export default function ProfileNotFound() {
  const t = useTranslations('notFound')

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#fbfaf9] px-6 py-12 text-[#040403e5]">
      <section className="w-full max-w-[440px] rounded-3xl border border-[#04040324] bg-white p-8 text-center shadow-[0_12px_40px_rgba(4,4,3,0.06)]">
        <div className="mb-4 flex justify-end">
          <LanguageSwitcher />
        </div>
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#43e660] text-lg font-extrabold">
          b
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.03em]">
          {t('title')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#040403a6]">
          {t('description')}
        </p>
        <Link
          href="/auth/register"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#141414] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#343430]"
        >
          {t('create')}
        </Link>
      </section>
    </main>
  )
}
