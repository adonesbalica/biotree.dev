'use server'

import { cookies } from 'next/headers'

import { isAppLocale, localeCookieName } from './locale'

export async function setLocaleAction(value: unknown) {
  if (!isAppLocale(value)) {
    return
  }

  const cookieStore = await cookies()
  cookieStore.set(localeCookieName, value, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
}
