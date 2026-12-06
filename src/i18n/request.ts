import { cookies } from 'next/headers'
import { getRequestConfig } from 'next-intl/server'

import en from '../../messages/en.json'
import ptBR from '../../messages/pt-BR.json'
import { defaultLocale, isAppLocale, localeCookieName } from './locale'

export default getRequestConfig(async () => {
  const savedLocale = (await cookies()).get(localeCookieName)?.value
  const locale = isAppLocale(savedLocale) ? savedLocale : defaultLocale

  return {
    locale,
    messages: locale === 'en' ? en : ptBR,
  }
})
