const redirectOrigin = 'http://biotree.invalid'

export function getSafeRedirectPath(
  value: string | null,
  fallback = '/auth',
) {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return fallback
  }

  try {
    const target = new URL(value, redirectOrigin)

    if (target.origin !== redirectOrigin) {
      return fallback
    }

    return `${target.pathname}${target.search}${target.hash}`
  } catch {
    return fallback
  }
}
