'use client'

import { useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'

import { setLocaleAction } from './actions'
import { isAppLocale, type AppLocale } from './locale'

export function LanguageSwitcher() {
  const locale = useLocale()
  const t = useTranslations('common')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const changeLocale = (value: string) => {
    if (!isAppLocale(value) || value === locale) {
      return
    }

    startTransition(async () => {
      await setLocaleAction(value as AppLocale)
      document.documentElement.lang = value
      router.refresh()
    })
  }

  return (
    <label className="inline-flex items-center gap-2">
      <span className="sr-only">{t('switchLanguage')}</span>
      <select
        aria-label={t('switchLanguage')}
        value={locale}
        disabled={isPending}
        onChange={event => changeLocale(event.target.value)}
        className="min-h-10 rounded-full border border-[#04040324] bg-white px-3 text-xs font-semibold text-[#141414] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:opacity-60"
      >
        <option value="en">English</option>
        <option value="pt-BR">Português (Brasil)</option>
      </select>
    </label>
  )
}
