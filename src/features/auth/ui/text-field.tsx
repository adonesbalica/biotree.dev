'use client'

import type { InputHTMLAttributes } from 'react'
import { useTranslations } from 'next-intl'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  prefix?: string
}

export function TextField({
  label,
  error,
  prefix,
  id,
  className,
  ...inputProps
}: TextFieldProps) {
  const t = useTranslations('common')
  const fieldId = id ?? inputProps.name
  const errorId = `${fieldId}-error`

  return (
    <div className="space-y-1">
      {prefix ? (
        <div className="flex items-center justify-between sm:hidden">
          <label htmlFor={fieldId} className="text-sm font-semibold">
            {label}
          </label>
          <span className="text-xs text-[#040403a6]">{prefix}</span>
        </div>
      ) : null}
      <div className="group relative">
        <input
          {...inputProps}
          id={fieldId}
          placeholder={prefix ? t('usernamePlaceholder') : ' '}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`peer h-14 w-full rounded-2xl border border-[#04040324] bg-white px-4 text-base text-[#040403e5] outline-none transition focus:border-[#27ae4f] focus:ring-2 focus:ring-[#27ae4f]/10 ${prefix ? 'pt-0 placeholder:text-[#040403a6] sm:ps-[112px] sm:pt-3 sm:placeholder:text-transparent' : 'pt-3 placeholder:text-transparent'} ${className ?? ''}`}
        />
        {prefix ? (
          <span className="pointer-events-none absolute start-4 top-1/2 hidden -translate-y-1/2 text-base text-[#040403a6] sm:block">
            {prefix}
          </span>
        ) : null}
        <label
          htmlFor={fieldId}
          className={`pointer-events-none absolute text-[#040403a6] transition-all ${prefix ? 'start-[112px] top-2 hidden text-xs sm:block' : 'start-4 top-1/2 -translate-y-1/2 text-base peer-focus:top-3 peer-focus:translate-y-0 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs'}`}
        >
          {label}
        </label>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="px-4 text-sm text-[#dc0000]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
