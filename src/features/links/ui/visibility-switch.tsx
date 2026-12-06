import { useTranslations } from 'next-intl'

import { InlineSpinner } from '@/src/components/inline-spinner'

type VisibilitySwitchProps = {
  checked: boolean
  pending: boolean
  disabled?: boolean
  label: string
  onToggle: () => void
}

export function VisibilitySwitch({
  checked,
  pending,
  disabled = false,
  label,
  onToggle,
}: VisibilitySwitchProps) {
  const t = useTranslations()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-busy={pending}
      aria-label={label}
      disabled={disabled || pending}
      onClick={onToggle}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-[#f0f0eb] text-[#141414]' : 'bg-white text-[#595954]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#141414]' : 'bg-[#d6d6d0]'
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
      <span className="inline-flex min-w-[4.5rem] items-center gap-1.5 text-left">
        {pending ? (
          <>
            <InlineSpinner />
            {t('common.saving')}
          </>
        ) : checked ? (
          t('dashboard.live')
        ) : (
          t('dashboard.hidden')
        )}
      </span>
    </button>
  )
}
