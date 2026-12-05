import {
  siDiscord,
  siFacebook,
  siGithub,
  siInstagram,
  siSpotify,
  siTiktok,
  siTwitch,
  siWhatsapp,
  siX,
  siYoutube,
} from 'simple-icons/icons'
import type { SimpleIcon } from 'simple-icons'

import type { LinkIconKey } from '../model/icons'
import { resolveLinkIcon } from '../model/icons'

const brandIcons: Partial<Record<Exclude<LinkIconKey, null>, SimpleIcon>> = {
  youtube: siYoutube,
  instagram: siInstagram,
  tiktok: siTiktok,
  x: siX,
  github: siGithub,
  facebook: siFacebook,
  spotify: siSpotify,
  twitch: siTwitch,
  discord: siDiscord,
  whatsapp: siWhatsapp,
}

type LinkIconProps = {
  icon: LinkIconKey
  url: string
  size?: 'small' | 'medium'
}

export function LinkIcon({ icon, url, size = 'medium' }: LinkIconProps) {
  const resolvedIcon = resolveLinkIcon(icon, url)
  const sizeClass = size === 'small' ? 'size-4' : 'size-5'
  const brand = brandIcons[resolvedIcon]

  if (brand) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={sizeClass}
        fill={`#${brand.hex}`}
      >
        <path d={brand.path} />
      </svg>
    )
  }

  if (resolvedIcon === 'linkedin') {
    return (
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-[3px] bg-[#0a66c2] font-extrabold leading-none text-white ${sizeClass} ${size === 'small' ? 'text-[9px]' : 'text-xs'}`}
      >
        in
      </span>
    )
  }

  if (resolvedIcon === 'email') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={sizeClass}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={sizeClass}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <path d="M10 13.5a4.25 4.25 0 0 0 6.02 0l3.25-3.25a4.25 4.25 0 0 0-6.01-6.01l-1.87 1.87" />
      <path d="M14 10.5a4.25 4.25 0 0 0-6.02 0l-3.25 3.25a4.25 4.25 0 0 0 6.01 6.01l1.87-1.87" />
    </svg>
  )
}
