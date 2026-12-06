import type { ReactNode } from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'

import { LocaleDocumentLanguage } from './locale-document-language'

export async function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = await getLocale()
  const messages = await getMessages()

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <LocaleDocumentLanguage />
      {children}
    </NextIntlClientProvider>
  )
}
