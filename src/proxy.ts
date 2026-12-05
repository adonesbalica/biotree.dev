import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

const authRoutes = new Set(['/auth', '/auth/register'])

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  // Cookie presence is only an optimistic check. Protected pages still
  // validate the session with Better Auth before rendering sensitive data.
  const hasSessionCookie = Boolean(getSessionCookie(request))

  if (!hasSessionCookie && !authRoutes.has(pathname)) {
    const signInUrl = new URL('/auth/register', request.url)
    signInUrl.searchParams.set('redirect', `${pathname}${search}`)
    return NextResponse.redirect(signInUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
