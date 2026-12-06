import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

import { isReservedUsername } from '@/src/lib/auth-reserved-usernames'

const authRoutes = new Set(['/auth', '/auth/register'])

function isPublicProfilePath(pathname: string) {
  const match = /^\/([^/]+)\/?$/.exec(pathname)
  const username = match?.[1]

  if (!username || !/^[a-zA-Z0-9._-]{3,30}$/.test(username)) {
    return false
  }

  return !isReservedUsername(username)
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  // Cookie presence is only an optimistic check. Protected pages still
  // validate the session with Better Auth before rendering sensitive data.
  const hasSessionCookie = Boolean(getSessionCookie(request))

  if (pathname === '/') {
    if (hasSessionCookie) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return NextResponse.next()
  }

  if (isPublicProfilePath(pathname)) {
    return NextResponse.next()
  }

  if (!hasSessionCookie && !authRoutes.has(pathname)) {
    const signInUrl = new URL('/auth/register', request.url)
    signInUrl.searchParams.set('redirect', `${pathname}${search}`)
    return NextResponse.redirect(signInUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest).*)',
  ],
}
