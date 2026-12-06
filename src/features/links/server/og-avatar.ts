import { cacheLife } from 'next/cache'

const maxAvatarBytes = 500_000

function isTrustedGoogleImage(url: URL) {
  return (
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    !url.port &&
    (url.hostname === 'googleusercontent.com' ||
      url.hostname.endsWith('.googleusercontent.com'))
  )
}

export async function getGoogleAvatarDataUrl(source: string | null) {
  'use cache'
  cacheLife('hours')

  if (!source) {
    return null
  }

  try {
    let url = new URL(source)
    if (!isTrustedGoogleImage(url)) {
      return null
    }

    let response: Response | null = null
    for (let redirectCount = 0; redirectCount <= 2; redirectCount += 1) {
      response = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(2500),
      })

      if (![301, 302, 303, 307, 308].includes(response.status)) {
        break
      }

      const location = response.headers.get('location')
      if (!location) {
        return null
      }

      url = new URL(location, url)
      if (!isTrustedGoogleImage(url)) {
        return null
      }
    }

    if (!response?.ok || !response.body) {
      return null
    }

    const contentType = response.headers
      .get('content-type')
      ?.split(';', 1)[0]
      ?.trim()
      .toLowerCase()

    if (
      !contentType ||
      !['image/jpeg', 'image/png'].includes(contentType)
    ) {
      return null
    }

    const declaredLength = Number(response.headers.get('content-length'))
    if (Number.isFinite(declaredLength) && declaredLength > maxAvatarBytes) {
      return null
    }

    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let totalBytes = 0

    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        break
      }

      totalBytes += value.byteLength
      if (totalBytes > maxAvatarBytes) {
        await reader.cancel()
        return null
      }

      chunks.push(value)
    }

    const image = Buffer.concat(chunks, totalBytes)
    return `data:${contentType};base64,${image.toString('base64')}`
  } catch {
    return null
  }
}
