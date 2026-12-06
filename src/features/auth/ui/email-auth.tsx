'use client'

import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'

import { authClient } from '@/src/lib/auth-client'
import { getSafeRedirectPath } from '@/src/lib/auth-redirect'
import { LanguageSwitcher } from '@/src/i18n/language-switcher'
import { InlineSpinner } from '@/src/components/inline-spinner'
import {
  createRegisterSchema,
  type RegisterFormValues,
} from '../model/register-schema'
import { TextField } from './text-field'

type FormNotice = {
  message: string
  isError: boolean
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.75 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.36c1.62 0 3.07.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0A11 11 0 0 0 2.15 7.05l3.69 2.84C6.71 7.29 9.14 4.36 12 4.36Z"
      />
    </svg>
  )
}

export default function EmailAuth() {
  const searchParams = useSearchParams()
  const locale = useLocale()
  const t = useTranslations('auth')
  const commonT = useTranslations('common')
  const validationT = useTranslations('validation')
  const registerSchema = useMemo(
    () =>
      createRegisterSchema({
        emailRequired: validationT('emailRequired'),
        emailInvalid: validationT('emailInvalid'),
      }),
    [validationT],
  )
  const redirectTo = getSafeRedirectPath(searchParams.get('redirect'))
  const [notice, setNotice] = useState<FormNotice | null>(null)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async ({ email }: RegisterFormValues) => {
    setNotice(null)

    try {
      const { error } = await authClient.signIn.magicLink({
        email,
        callbackURL: redirectTo,
        newUserCallbackURL: redirectTo,
        metadata: { locale },
      })

      if (error) {
        setNotice({
          message: t('sendFailed'),
          isError: true,
        })
        return
      }

      setNotice({
        message: t('checkEmail', { email }),
        isError: false,
      })
    } catch {
      setNotice({
        message: t('sendFailed'),
        isError: true,
      })
    }
  }

  const signInWithGoogle = async () => {
    setNotice(null)
    setIsGoogleLoading(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: redirectTo,
      })

      if (error) {
        setNotice({
          message: t('googleFailed'),
          isError: true,
        })
      }
    } catch {
      setNotice({
        message: t('googleFailed'),
        isError: true,
      })
    } finally {
      setIsGoogleLoading(false)
    }
  }

  const focusEmailInput = () => {
    setNotice(null)
    document.getElementById('email')?.focus()
  }

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#fbfaf9] px-6 py-12 text-[#040403e5]">
      <div className="fixed right-4 top-4 z-10">
        <LanguageSwitcher />
      </div>
      <section
        aria-labelledby="register-heading"
        className="w-full max-w-[480px]"
      >
        <div className="mb-9 text-center">
          <Link
            href="/"
            aria-label={commonT('biotreeHome')}
            className="mb-8 inline-flex items-center gap-2 text-xl font-extrabold tracking-tight"
          >
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-full bg-[#43e660] text-sm"
            >
              b
            </span>
            biotree
          </Link>
          <h1
            id="register-heading"
            className="text-[32px] leading-tight font-extrabold tracking-[-0.03em]"
          >
            {t('loginTitle')}
          </h1>
          <p className="mt-3 text-base text-[#040403a6]">
            {t('emailIntro')}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <TextField
            {...register('email', {
              onChange: () => setNotice(null),
            })}
            label={t('emailLabel')}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="mt-2 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-6 text-base font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <InlineSpinner />
                {t('sending')}
              </>
            ) : (
              t('sendLink')
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-xs leading-relaxed text-[#040403a6]">
          {t('termsLead')}{' '}
          <a href="#terms" className="underline underline-offset-2">
            {t('terms')}
          </a>{' '}
          {t('and')}{' '}
          <a href="#privacy" className="underline underline-offset-2">
            {t('privacy')}
          </a>
          .
        </p>

        <div
          aria-hidden="true"
          className="my-6 flex items-center gap-4 text-xs text-[#040403a6]"
        >
          <span className="h-px flex-1 bg-[#04040314]" />
          {t('or')}
          <span className="h-px flex-1 bg-[#04040314]" />
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={isGoogleLoading || isSubmitting}
            aria-busy={isGoogleLoading}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-full border border-[#04040324] bg-white px-6 text-base font-semibold transition-colors hover:bg-[#fbfaf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
          >
            <GoogleMark />
            {isGoogleLoading ? (
              <>
                <InlineSpinner />
                {t('connecting')}
              </>
            ) : (
              t('continueGoogle')
            )}
          </button>
        </div>

        <p className="mt-8 text-center text-sm text-[#040403a6]">
          {t('alreadyAccount')}{' '}
          <button
            type="button"
            onClick={focusEmailInput}
            className="font-semibold text-[#040403e5] underline underline-offset-2"
          >
            {t('logIn')}
          </button>
        </p>

        <p
          aria-live="polite"
          role="status"
          className={`mt-4 min-h-5 text-center text-sm ${notice?.isError ? 'text-[#dc0000]' : 'text-[#355d3b]'}`}
        >
          {notice?.message}
        </p>
      </section>
    </main>
  )
}
