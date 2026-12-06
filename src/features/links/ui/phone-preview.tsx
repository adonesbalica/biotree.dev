'use client'

import { useTranslations } from 'next-intl'

import type { LinkItem } from '../model/schemas'
import { LinkIcon } from './link-icon'
import { ProfileAvatar } from './profile-avatar'

type PhonePreviewProps = {
  displayName: string
  username: string
  bio: string
  image: string | null
  links: LinkItem[]
}

export function PhonePreview({
  displayName,
  username,
  bio,
  image,
  links,
}: PhonePreviewProps) {
  const t = useTranslations('preview')
  const activeLinks = links.filter((item) => item.isActive)

  return (
    <aside
      aria-label={t('label')}
      className="flex justify-center"
    >
      <div className="w-full max-w-[290px] rounded-[38px] border-[7px] border-[#141414] bg-white p-3 shadow-[0_20px_60px_rgba(4,4,3,0.14)]">
        <div
          aria-hidden="true"
          className="mx-auto mb-5 h-5 w-24 rounded-full bg-[#141414]"
        />
        <div className="flex min-h-[510px] flex-col rounded-[27px] bg-[#fbfaf9] px-4 pb-5 pt-4">
          <div className="flex flex-col items-center text-center">
            <ProfileAvatar
              image={image}
              displayName={displayName}
              size="small"
            />
            <p className="mt-3 max-w-full truncate text-base font-extrabold text-[#040403e5]">
              {displayName || t('yourName')}
            </p>
            <p className="mt-0.5 text-xs text-[#040403a6]">@{username}</p>
            {bio ? (
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#040403a6]">
                {bio}
              </p>
            ) : null}
          </div>

          <div className="mt-5 space-y-2.5">
            {activeLinks.length ? (
              activeLinks.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-[#04040324] bg-white px-3 text-xs font-semibold text-[#040403e5]"
                >
                  <span className="grid size-5 shrink-0 place-items-center">
                    <LinkIcon icon={item.icon} url={item.url} size="small" />
                  </span>
                  <span className="truncate">{item.title || t('yourLink')}</span>
                  <span aria-hidden="true" className="ml-auto text-[#040403a6]">
                    ↗
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-[#04040324] px-3 py-6 text-center text-xs text-[#040403a6]">
                {t('emptyLinks')}
              </div>
            )}
          </div>

          <div className="mt-auto pt-5 text-center text-[10px] font-semibold text-[#040403a6]">
            {t('madeWith')}
          </div>
        </div>
      </div>
    </aside>
  )
}
