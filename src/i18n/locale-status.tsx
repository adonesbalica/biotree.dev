'use client'

import { useTranslations } from 'next-intl'

type StatusMessage =
  | 'loading'
  | 'checkingSession'
  | 'loadingSignIn'
  | 'loadingProfile'

export function LocaleStatus({ message }: { message: StatusMessage }) {
  const t = useTranslations('common')

  return t(message)
}
