import { z } from 'zod'

export const linkIconKeys = [
  'youtube',
  'instagram',
  'tiktok',
  'x',
  'github',
  'linkedin',
  'facebook',
  'spotify',
  'twitch',
  'discord',
  'whatsapp',
  'email',
  'link',
] as const

export const linkIconSchema = z.enum(linkIconKeys).nullable()
export type LinkIconKey = z.infer<typeof linkIconSchema>
export type LinkIconSelection = LinkIconKey | 'auto'

export const linkIconOptions: {
  value: LinkIconSelection
  label: string
}[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'x', label: 'X' },
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'spotify', label: 'Spotify' },
  { value: 'twitch', label: 'Twitch' },
  { value: 'discord', label: 'Discord' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
  { value: 'link', label: 'Link' },
]

const domains: Record<Exclude<LinkIconKey, null>, string[]> = {
  youtube: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
  instagram: ['instagram.com'],
  tiktok: ['tiktok.com'],
  x: ['x.com', 'twitter.com'],
  github: ['github.com', 'gist.github.com'],
  linkedin: ['linkedin.com', 'lnkd.in'],
  facebook: ['facebook.com', 'fb.com', 'm.facebook.com'],
  spotify: ['spotify.com', 'open.spotify.com'],
  twitch: ['twitch.tv', 'twitch.com'],
  discord: ['discord.com', 'discord.gg'],
  whatsapp: ['whatsapp.com', 'wa.me'],
  email: [],
  link: [],
}

export function detectLinkIcon(url: string): Exclude<LinkIconKey, null> {
  if (url.trim().toLowerCase().startsWith('mailto:')) {
    return 'email'
  }

  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '')

    for (const [icon, hosts] of Object.entries(domains) as [
      Exclude<LinkIconKey, null>,
      string[],
    ][]) {
      if (
        hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`))
      ) {
        return icon
      }
    }
  } catch {
    return 'link'
  }

  return 'link'
}

export function resolveLinkIcon(icon: LinkIconKey, url: string) {
  return icon ?? detectLinkIcon(url)
}

export function normalizeLinkIcon(value: string | null): LinkIconKey {
  const parsed = linkIconSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}
